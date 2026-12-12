import processManager from '@src/libs/process-manager'

import { getStorageValue1, setStorageValue1 } from '@src/browser-api/storage.api'
import { getCurrentTab, getTab } from '@src/browser-api/tabs.api'
import { bannerTypes } from '@src/constants/banners.constants'
import { configInputIds, DEFAULT_CONTEXT } from '@src/constants/config.constants'
import { storageKeys } from '@src/constants/storage.constants'
import { getConfigValueByInputId } from '@src/helpers/config.helpers'
import { setUpHandlers } from '@src/helpers/process.helpers'
import { ensureOffscreenIsActive } from './offscreen.helpers'
import processHandlers from './process-handlers'

let sidePanelPort = null
let queueNotificationTail = Promise.resolve()

const backgroundHandler = setUpHandlers(processHandlers, async (_request, sender) => {
  return { sender }
})

const notifyOffscreenQueueChanged = (queueRevision = {}) => {
  const notification = queueNotificationTail.then(async () => {
    await ensureOffscreenIsActive()
    await processManager.queueChanged({ queueRevision })
  })

  queueNotificationTail = notification.catch(() => undefined)
  return notification
}

const updateOffscreenTermOpenState = async () => {
  await ensureOffscreenIsActive()
  await processManager.updateTermOpenState({ isTermOpen: !!sidePanelPort })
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
    const updatedQueueValue = changes[storageKeys.QUEUE].newValue

    await notifyOffscreenQueueChanged(updatedQueueValue)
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
    updateOffscreenTermOpenState().catch(error => {
      console.error('Unable to update the offscreen terminal state.', error)
    })
  })

  updateOffscreenTermOpenState().catch(error => {
    console.error('Unable to update the offscreen terminal state.', error)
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
