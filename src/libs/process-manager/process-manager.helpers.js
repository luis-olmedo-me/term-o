import { processNames } from '@src/constants/process.constants'
import { overwriteMessage } from '@src/helpers/messages.helpers'

const createWorkerRequest = ({ tabId, type, data, defaultResponse }) => {
  return new Promise((resolve, reject) => {
    const callback = response => {
      const lastError = chrome.runtime.lastError
      const hasData = typeof response?.data !== 'undefined'

      if (lastError) {
        const error = overwriteMessage(lastError.message)

        return reject(error)
      }

      if (response.status !== 'ok') return reject(response.error)

      resolve(hasData ? response.data : defaultResponse)
    }

    // FIXME: Remove this check when the background process is fully migrated to use the new process manager.
    if (tabId && typeof chrome.tabs?.sendMessage === 'function') {
      chrome.tabs.sendMessage(tabId, { type, data }, callback)
    } else {
      const request = tabId
        ? { type: processNames.SEND_TO_TAB, data: { data: { tabId, type, data } } }
        : { type, data }

      chrome.runtime.sendMessage(request, callback)
    }
  })
}
export const createWorkerProcessRequest = ({ tabId, type, data, defaultResponse }) => {
  return new Promise((resolve, reject) => {
    const callback = data => {
      resolve(typeof data === 'undefined' ? defaultResponse : data)
    }

    const createWorker = data => {
      createWorkerRequest({ tabId, type, data, defaultResponse: {} }).then(callback).catch(reject)
    }

    createWorker({ data })
  })
}
