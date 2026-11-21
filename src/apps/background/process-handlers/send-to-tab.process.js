import { overwriteMessage } from '@src/helpers/messages.helpers'

export default (resolve, reject, data, { sender }) => {
  const { tabId, type, data: messageData } = data
  const extensionOrigin = chrome.runtime.getURL('')

  if (!sender.url?.startsWith(extensionOrigin)) {
    reject('Only extension pages can dispatch messages to tabs.')
    return
  }

  if (!Number.isInteger(tabId) || typeof type !== 'string') {
    reject('A valid tabId and message type are required.')
    return
  }

  chrome.tabs.sendMessage(tabId, { type, data: messageData }, response => {
    const lastError = chrome.runtime.lastError

    if (lastError) {
      reject(overwriteMessage(lastError.message))
      return
    }

    if (response?.status === 'error') {
      reject(response.error)
      return
    }

    if (response?.status !== 'ok') {
      reject('The tab did not return a valid response.')
      return
    }

    resolve(response.data)
  })
}
