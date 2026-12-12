import { processNames } from '@src/constants/process.constants'
import { createMessage, sendMessageRequest } from '@src/helpers/message-transport.helpers'
import { overwriteMessage } from '@src/helpers/messages.helpers'

const formatError = error => {
  const message = error instanceof Error ? error.message : String(error)
  const errorMessage = overwriteMessage(message)

  return Promise.reject(errorMessage)
}

export const createWorkerProcessRequest = ({ tabId, type, data, defaultResponse }) => {
  const request = createMessage({ type, payload: data ?? {} })
  const hasTabMessaging = tabId && typeof chrome.tabs?.sendMessage === 'function'
  const shouldForwardProcess = Boolean(tabId) && !hasTabMessaging

  const formatData = data => (typeof data === 'undefined' ? defaultResponse : data)
  const sendMessage = hasTabMessaging
    ? (message, callback) => chrome.tabs.sendMessage(tabId, message, callback)
    : (message, callback) => chrome.runtime.sendMessage(message, callback)

  const routedRequest = shouldForwardProcess
    ? createMessage({
        type: processNames.SEND_TO_TAB,
        payload: { tabId, message: request }
      })
    : request

  return sendMessageRequest(sendMessage, routedRequest).then(formatData).catch(formatError)
}
