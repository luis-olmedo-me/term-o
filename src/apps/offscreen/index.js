import { setUpHandlers } from '@src/helpers/process.helpers'
import processHandlers from './process-handlers'

const offscreenHandler = setUpHandlers(processHandlers, async (_request, sender) => ({ sender }))

chrome.runtime.onMessage.addListener(offscreenHandler)
