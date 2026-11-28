import commandBases from '@src/commands'
import CommandParser from '@src/libs/command-parser/manual'
import Storage from '@src/libs/storage/manual'

import { getStorageValue1, setStorageValue1 } from '@src/browser-api/storage.api'
import { getCurrentTab, getTab } from '@src/browser-api/tabs.api'
import { bannerTypes } from '@src/constants/banners.constants'
import { commandMessageTypes } from '@src/constants/command-messages.constants'
import { configInputIds, DEFAULT_CONTEXT } from '@src/constants/config.constants'
import { queueStatuses } from '@src/constants/queue.constants'
import { storageKeys } from '@src/constants/storage.constants'
import { getConfigValueByInputId } from '@src/helpers/config.helpers'
import {
  createMessage,
  createMessageResponse,
  isMessage,
  sendMessageRequest
} from '@src/helpers/message-transport.helpers'
import { setUpHandlers } from '@src/helpers/process.helpers'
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

const backgroundHandler = setUpHandlers(processHandlers, async (_request, sender) => {
  const storage = await getStorage()

  return {
    sender,
    storage,
    commandParser: getCommandParser(storage),
    isTermOpen: !!sidePanelPort
  }
})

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

  const message = createMessage({
    type: commandMessageTypes.RUN_COMMAND,
    payload
  })

  const result = await sendMessageRequest(
    (request, callback) => chrome.runtime.sendMessage(request, callback),
    message
  )

  if (!result || typeof result !== 'object') {
    throw new Error('The offscreen document returned no command result.')
  }

  return result
}

chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })

chrome.tabs.onActivated.addListener(async activeInfo => {
  const config = await getStorageValue1(storageKeys.CONFIG)
  const switchTabAutomatically = getConfigValueByInputId(
    config,
    configInputIds.SWITCH_TAB_AUTOMATICALLY
  )

  if (!switchTabAutomatically) return
  const tab = await getTab({ tabId: activeInfo.tabId })

  setStorageValue1(storageKeys.TAB, tab)
})

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, updatedTab) => {
  if (changeInfo.status !== 'complete') return
  const tab = await getStorageValue1(storageKeys.TAB)

  if (tab.id === tabId) setStorageValue1(storageKeys.TAB, updatedTab)
})

chrome.runtime.onInstalled.addListener(async () => {
  const tab = await getCurrentTab()

  await ensureOffscreenIsActive()
  setStorageValue1(storageKeys.TAB, tab)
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
  const { commandId, command } = message.payload

  if (
    sender.url !== chrome.runtime.getURL('offscreen.html') ||
    !commandId ||
    !command ||
    typeof command.id !== 'string' ||
    typeof command.status !== 'string'
  ) {
    sendResponse(createMessageResponse(message, { error: 'Invalid command progress update.' }))
    return
  }

  const storage = await getStorage()
  const queue = storage.get(storageKeys.QUEUE)
  const queueItem = queue.managed.find(item => item.id === commandId)

  if (queueItem?.status === queueStatuses.IN_PROGRESS) {
    queue.change(commandId, command)
  }

  sendResponse(createMessageResponse(message, { data: { updated: !!queueItem } }))
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (isMessage(request) && request.type === commandMessageTypes.COMMAND_PROGRESS) {
    handleCommandProgress(request, sender, sendResponse).catch(error => {
      sendResponse(
        createMessageResponse(request, {
          error: error instanceof Error ? error.message : String(error)
        })
      )
    })

    return true
  }

  return backgroundHandler(request, sender, sendResponse)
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
