import processManager from '@src/libs/process-manager'

import { switchOrCreateTab } from '@src/browser-api/tabs.api'

export const handleRetry = async queueItemId => {
  try {
    const wasRetried = await processManager.retryQueueItem({ queueItemId })

    if (!wasRetried) console.warn(`Queue item "${queueItemId}" is no longer retryable.`)
  } catch (error) {
    console.error(`Unable to retry queue item "${queueItemId}".`, error)
  }
}

export const handleCancelCurrent = async () => {
  try {
    const wasCancelled = await processManager.cancelCurrentQueueItem()

    if (!wasCancelled) console.warn('There is no command currently executing.')
  } catch (error) {
    console.error('Unable to cancel the current command.', error)
  }
}

export const handleRefreshClick = () => {
  chrome.runtime.reload()
}

export const handleGearClick = () => {
  switchOrCreateTab({ url: chrome.runtime.getURL('configuration.html') })
}
