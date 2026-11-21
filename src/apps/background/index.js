import commandBases from '@src/commands'
import CommandParser from '@src/libs/command-parser/manual'
import Storage from '@src/libs/storage/manual'

import { getCurrentTab, getTab } from '@src/browser-api/tabs.api'
import { bannerTypes } from '@src/constants/banners.constants'
import {
  commandMessageTypes,
  createCommandMessage,
  createCommandResponse,
  isCommandMessage
} from '@src/constants/command-messages.constants'
import { configInputIds, DEFAULT_CONTEXT } from '@src/constants/config.constants'
import { queueStatuses } from '@src/constants/queue.constants'
import { storageKeys } from '@src/constants/storage.constants'
import processHandlers from './process-handlers'
import { executeNextQueuedCommand } from './queue.runner'

let storageInstance
let commandParserInstance
let sidePanelPort = null

const getStorage = async () => {
  if (!storageInstance) storageInstance = new Storage().handleStorageChangesManually()
  if (!storageInstance.initiated) await storageInstance.init()

  return storageInstance
}

const getCommandParser = storage => {
  if (!commandParserInstance) commandParserInstance = new CommandParser(commandBases)

  const aliases = storage.get(storageKeys.ALIASES)
  const addons = storage.get(storageKeys.ADDONS)

  const addonNames = addons.values.map(addon => addon.name)
  const externalBases = addons.asCommands(addonNames)

  commandParserInstance.setAliases(aliases)
  commandParserInstance.setExternalBases(externalBases)

  return commandParserInstance
}

const ensureOffscreenIsActive = async () => {
  const exists = await chrome.offscreen.hasDocument()

  if (!exists) {
    await chrome.offscreen.createDocument({
      url: 'offscreen.html',
      reasons: ['IFRAME_SCRIPTING'],
      justification: 'Secure execution of dynamic code inside a sandboxed iframe.'
    })
  }
}

const runCommandInOffscreen = async payload => {
  await ensureOffscreenIsActive()

  const message = createCommandMessage({
    type: commandMessageTypes.RUN_COMMAND,
    commandId: payload.commandId,
    payload
  })
  const response = await chrome.runtime.sendMessage(message)

  if (
    !isCommandMessage(response) ||
    response.type !== commandMessageTypes.RESPONSE ||
    response.requestId !== message.requestId ||
    response.commandId !== message.commandId
  ) {
    throw new Error('The offscreen document returned an invalid command response.')
  }

  if (!response.payload.ok) {
    throw new Error(String(response.payload.error || 'The offscreen command failed.'))
  }

  if (!response.payload.data || typeof response.payload.data !== 'object') {
    throw new Error('The offscreen document returned no command result.')
  }

  return response.payload.data
}

chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })

chrome.tabs.onActivated.addListener(async activeInfo => {
  const storage = await getStorage()
  const config = storage.get(storageKeys.CONFIG)
  const switchTabAutomatically = config.getValueById(configInputIds.SWITCH_TAB_AUTOMATICALLY)

  if (!switchTabAutomatically) return
  const tab = await getTab({ tabId: activeInfo.tabId })

  storage.set(storageKeys.TAB, tab)
})

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, updatedTab) => {
  if (changeInfo.status !== 'complete') return
  const storage = await getStorage()
  const tab = storage.get(storageKeys.TAB)

  if (tab.id === tabId) storage.set(storageKeys.TAB, updatedTab)
})

chrome.runtime.onInstalled.addListener(async () => {
  const storage = await getStorage()
  const tab = await getCurrentTab()

  storage.set(storageKeys.TAB, tab)
  await ensureOffscreenIsActive()
})

chrome.storage.onChanged.addListener(async changes => {
  const hasQueueChanges = storageKeys.QUEUE in changes
  const storage = await getStorage()
  const commandParser = getCommandParser(storage)

  const isValidUpdate = storageInstance.handleStorageChanges(changes)

  if (hasQueueChanges && isValidUpdate) {
    await executeNextQueuedCommand({
      storage,
      commandParser,
      isTermOpen: !!sidePanelPort,
      runCommandInOffscreen
    })
  }
})

const handleCommandProgress = async (message, sender, sendResponse) => {
  if (
    sender.url !== chrome.runtime.getURL('offscreen.html') ||
    !message.commandId ||
    !message.payload.command ||
    typeof message.payload.command.id !== 'string' ||
    typeof message.payload.command.status !== 'string'
  ) {
    sendResponse(createCommandResponse(message, { error: 'Invalid command progress update.' }))
    return
  }

  const storage = await getStorage()
  const queue = storage.get(storageKeys.QUEUE)
  const queueItem = queue.managed.find(item => item.id === message.commandId)

  if (queueItem?.status === queueStatuses.IN_PROGRESS) {
    queue.change(message.commandId, message.payload.command)
  }

  sendResponse(createCommandResponse(message, { data: { updated: !!queueItem } }))
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (isCommandMessage(request)) {
    if (request.type !== commandMessageTypes.COMMAND_PROGRESS) return

    handleCommandProgress(request, sender, sendResponse).catch(error => {
      sendResponse(
        createCommandResponse(request, {
          error: error instanceof Error ? error.message : String(error)
        })
      )
    })

    return true
  }

  const { data } = request.data || {}
  const handler = processHandlers[request.type]

  if (!handler) return
  const prepareHandler = async () => {
    const storage = await getStorage()
    const commandParser = getCommandParser(storage)
    const isTermOpen = !!sidePanelPort

    handler(
      data => sendResponse({ status: 'ok', data }),
      error => sendResponse({ status: 'error', error }),
      data,
      { sender, storage, commandParser, isTermOpen }
    )
  }

  prepareHandler()

  return true
})

chrome.runtime.onConnect.addListener(port => {
  if (port.name !== 'sidepanel') return
  sidePanelPort = port

  port.onDisconnect.addListener(() => {
    sidePanelPort = null
  })
})

chrome.runtime.onInstalled.addListener(async details => {
  if (details.reason !== 'update') return
  const was090 = details.previousVersion === '0.9.0'
  const was091 = details.previousVersion === '0.9.1'
  const was092 = details.previousVersion === '0.9.2'
  const was093 = details.previousVersion === '0.9.3'

  if (was090) {
    const storage = await getStorage()
    const config = storage.get(storageKeys.CONFIG)
    const banners = storage.get(storageKeys.BANNERS)

    config.change(configInputIds.CONTEXT, DEFAULT_CONTEXT)
    banners.addOrUpdate({
      message: `Invalid terminal context line were cleared.`,
      type: bannerTypes.INFO,
      id: 'terminal-context-outdated'
    })
  }

  if (was093 || was092 || was091 || was090) {
    const storage = await getStorage()
    const banners = storage.get(storageKeys.BANNERS)

    storage.set(storageKeys.EVENTS, [])
    banners.addOrUpdate({
      message: `Invalid tab events were cleared.`,
      type: bannerTypes.INFO,
      id: 'tab-events-outdated'
    })
  }
})
