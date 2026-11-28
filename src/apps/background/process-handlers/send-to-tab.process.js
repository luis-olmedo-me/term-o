import { isMessage, sendMessageRequest } from '@src/helpers/message-transport.helpers'
import { overwriteMessage } from '@src/helpers/messages.helpers'

export default async (resolve, reject, data) => {
  const { tabId, message } = data

  if (!Number.isInteger(tabId) || !isMessage(message)) {
    reject('A valid tabId and message type are required.')
    return
  }

  try {
    const response = await sendMessageRequest(
      (request, callback) => chrome.tabs.sendMessage(tabId, request, callback),
      message
    )

    resolve(response)
  } catch (error) {
    const message = overwriteMessage(error instanceof Error ? error.message : String(error))

    reject(message)
  }
}
