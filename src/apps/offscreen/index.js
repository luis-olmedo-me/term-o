import { setUpHandlers } from '@src/helpers/process.helpers'
import { notifyQueueChanged } from './queue.scheduler'
import processHandlers from './process-handlers'

const offscreenHandler = setUpHandlers(processHandlers, async (_request, sender) => ({ sender }))

chrome.runtime.onMessage.addListener(offscreenHandler)

notifyQueueChanged(false)
