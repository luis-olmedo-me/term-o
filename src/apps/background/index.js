import processManager from '@src/libs/process-manager'

import { getStorageValue, setStorageValue } from '@src/browser-api/storage.api'
import { getCurrentTab, getTab } from '@src/browser-api/tabs.api'
import { configInputIds } from '@src/constants/config.constants'
import { storageKeys } from '@src/constants/storage.constants'
import { getConfigValueByInputId } from '@src/helpers/config.helpers'
import { setUpHandlers } from '@src/helpers/process.helpers'
import { createInternalTab } from '@src/helpers/tabs.helpers'
import { ensureOffscreenIsActive } from './helpers/offscreen.helpers'
import processHandlers from './process-handlers'

let queueNotificationTail = Promise.resolve()

const backgroundHandler = setUpHandlers(processHandlers, async (_request, sender) => {
  return { sender }
})

const notifyOffscreenQueueChanged = queueRevision => {
  const data = typeof queueRevision === 'undefined' ? {} : { queueRevision }

  const notification = queueNotificationTail.then(async () => {
    await ensureOffscreenIsActive()
    await processManager.queueChanged(data)
  })

  queueNotificationTail = notification.catch(() => undefined)
  return notification
}

const signalOffscreenTermOpenState = async isTermOpen => {
  await ensureOffscreenIsActive()
  await processManager.updateTermOpenState({ isTermOpen })
}

chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })

chrome.tabs.onActivated.addListener(async activeInfo => {
  const config = await getStorageValue(storageKeys.CONFIG)
  const switchTabAutomatically = getConfigValueByInputId(
    config,
    configInputIds.SWITCH_TAB_AUTOMATICALLY
  )

  if (!switchTabAutomatically) return
  const tab = await getTab({ tabId: activeInfo.tabId })

  await setStorageValue(storageKeys.TAB, tab)
})

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, updatedTab) => {
  if (changeInfo.status !== 'complete') return
  const tab = await getStorageValue(storageKeys.TAB)
  const internalTab = createInternalTab(updatedTab)

  if (tab.id === tabId) await setStorageValue(storageKeys.TAB, internalTab)
})

chrome.runtime.onInstalled.addListener(async () => {
  const tab = await getCurrentTab()

  await setStorageValue(storageKeys.TAB, tab)
  await notifyOffscreenQueueChanged()
})

chrome.storage.onChanged.addListener(async changes => {
  const queueChanges = changes[storageKeys.QUEUE]

  if (!queueChanges) return

  try {
    await notifyOffscreenQueueChanged(queueChanges.newValue)
  } catch (error) {
    console.error('Unable to notify the offscreen queue scheduler.', error)
  }
})

chrome.runtime.onMessage.addListener(backgroundHandler)

chrome.runtime.onConnect.addListener(port => {
  if (port.name !== 'sidepanel') return

  port.onDisconnect.addListener(() => {
    signalOffscreenTermOpenState(false).catch(error => {
      console.error('Unable to update the offscreen terminal state.', error)
    })
  })

  signalOffscreenTermOpenState(true).catch(error => {
    console.error('Unable to update the offscreen terminal state.', error)
  })
})

chrome.runtime.onStartup.addListener(() => {
  notifyOffscreenQueueChanged().catch(error => {
    console.error('Unable to restart the offscreen queue scheduler.', error)
  })
})
