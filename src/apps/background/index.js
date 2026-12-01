import commandBases from '@src/commands'
import CommandParser from '@src/libs/command-parser/manual'

import { getStorageValue1, setStorageValue1 } from '@src/browser-api/storage.api'
import { getCurrentTab, getTab } from '@src/browser-api/tabs.api'
import { bannerTypes } from '@src/constants/banners.constants'
import { configInputIds, DEFAULT_CONTEXT } from '@src/constants/config.constants'
import { storageKeys } from '@src/constants/storage.constants'
import { convertAddonsToCommands } from '@src/helpers/addons.helpers'
import { getConfigValueByInputId } from '@src/helpers/config.helpers'
import { setUpHandlers } from '@src/helpers/process.helpers'
import processManager from '@src/libs/process-manager'
import processHandlers from './process-handlers'

let commandParserInstance
let sidePanelPort = null
let offscreenCreation

const getCommandParser = async () => {
  if (!commandParserInstance) commandParserInstance = new CommandParser(commandBases)

  const [aliases, addons] = await Promise.all([
    getStorageValue1(storageKeys.ALIASES),
    getStorageValue1(storageKeys.ADDONS)
  ])

  const externalBases = convertAddonsToCommands(addons)

  commandParserInstance.setAliases(aliases)
  commandParserInstance.setExternalBases(externalBases)

  return commandParserInstance
}

const backgroundHandler = setUpHandlers(processHandlers, async (_request, sender) => {
  return {
    sender,
    commandParser: await getCommandParser(),
    isTermOpen: !!sidePanelPort
  }
})

const ensureOffscreenIsActive = async () => {
  const exists = await chrome.offscreen.hasDocument()

  if (exists) return
  if (offscreenCreation) return offscreenCreation

  offscreenCreation = chrome.offscreen.createDocument({
    url: 'offscreen.html',
    reasons: ['IFRAME_SCRIPTING'],
    justification: 'Secure execution of dynamic code inside a sandboxed iframe.'
  })

  try {
    await offscreenCreation
  } finally {
    offscreenCreation = null
  }
}

const notifyOffscreenQueueChanged = async () => {
  await ensureOffscreenIsActive()
  await processManager.queueChanged({ isTermOpen: !!sidePanelPort })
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

  await setStorageValue1(storageKeys.TAB, tab)
  await notifyOffscreenQueueChanged()
})

chrome.storage.onChanged.addListener(async changes => {
  if (!(storageKeys.QUEUE in changes)) return

  try {
    await notifyOffscreenQueueChanged()
  } catch (error) {
    console.error('Unable to notify the offscreen queue scheduler.', error)
  }
})

chrome.runtime.onMessage.addListener(backgroundHandler)

chrome.runtime.onConnect.addListener(port => {
  if (port.name !== 'sidepanel') return
  sidePanelPort = port

  port.onDisconnect.addListener(() => {
    sidePanelPort = null
    notifyOffscreenQueueChanged().catch(error => {
      console.error('Unable to notify the offscreen queue scheduler.', error)
    })
  })

  notifyOffscreenQueueChanged().catch(error => {
    console.error('Unable to notify the offscreen queue scheduler.', error)
  })
})

chrome.runtime.onStartup.addListener(() => {
  notifyOffscreenQueueChanged().catch(error => {
    console.error('Unable to restart the offscreen queue scheduler.', error)
  })
})

chrome.runtime.onInstalled.addListener(async details => {
  if (details.reason !== 'update') return
  const was090 = details.previousVersion === '0.9.0'
  const was091 = details.previousVersion === '0.9.1'
  const was092 = details.previousVersion === '0.9.2'
  const was093 = details.previousVersion === '0.9.3'

  if (was090) {
    const [config, banners] = await Promise.all([
      getStorageValue1(storageKeys.CONFIG),
      getStorageValue1(storageKeys.BANNERS)
    ])
    const updatedBanners = banners
      .filter(banner => banner.id !== 'terminal-context-outdated')
      .concat({
        message: 'Invalid terminal context line were cleared.',
        type: bannerTypes.INFO,
        id: 'terminal-context-outdated'
      })
      .slice(-3)

    await setStorageValue1(storageKeys.CONFIG, {
      ...config,
      [configInputIds.CONTEXT]: DEFAULT_CONTEXT
    })
    await setStorageValue1(storageKeys.BANNERS, updatedBanners)
  }

  if (was093 || was092 || was091 || was090) {
    await setStorageValue1(storageKeys.EVENTS, [])

    const banners = await getStorageValue1(storageKeys.BANNERS)
    const updatedBanners = banners
      .filter(banner => banner.id !== 'tab-events-outdated')
      .concat({
        message: 'Invalid tab events were cleared.',
        type: bannerTypes.INFO,
        id: 'tab-events-outdated'
      })
      .slice(-3)

    await setStorageValue1(storageKeys.BANNERS, updatedBanners)
  }
})
