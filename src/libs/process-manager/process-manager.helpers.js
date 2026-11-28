import { processNames } from '@src/constants/process.constants'
import { createMessage, sendMessageRequest } from '@src/helpers/message-transport.helpers'
import { overwriteMessage } from '@src/helpers/messages.helpers'

export const createWorkerProcessRequest = ({ tabId, type, data, defaultResponse }) => {
  const request = createMessage({ type, payload: data ?? {} })
  const hasTabMessaging = tabId && typeof chrome.tabs?.sendMessage === 'function'
  const routedRequest =
    tabId && !hasTabMessaging
      ? createMessage({
          type: processNames.SEND_TO_TAB,
          payload: { tabId, message: request }
        })
      : request
  const sendMessage = hasTabMessaging
    ? (message, callback) => chrome.tabs.sendMessage(tabId, message, callback)
    : (message, callback) => chrome.runtime.sendMessage(message, callback)

  return sendMessageRequest(sendMessage, routedRequest)
    .then(data => (typeof data === 'undefined' ? defaultResponse : data))
    .catch(error => {
      const message = error instanceof Error ? error.message : String(error)

      return Promise.reject(overwriteMessage(message))
    })
}
