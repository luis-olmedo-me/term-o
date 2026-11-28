import { createUUIDv4 } from '@src/helpers/utils.helpers'
import {
  messageProtocol,
  messageProtocolVersion,
  messageTypes
} from '@src/constants/message-transport.constants'

export const createMessage = ({ type, requestId = createUUIDv4(), payload = {} }) => {
  if (typeof type !== 'string' || !type) throw new TypeError('Messages require a type.')
  if (typeof requestId !== 'string' || !requestId) {
    throw new TypeError('Messages require a requestId.')
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new TypeError('Message payloads must be objects.')
  }

  return {
    protocol: messageProtocol,
    version: messageProtocolVersion,
    type,
    requestId,
    payload
  }
}

export const createMessageResponse = (request, { data, error = null } = {}) => {
  const payload =
    error === null
      ? { ok: true, data }
      : { ok: false, error: error instanceof Error ? error.message : String(error) }

  return createMessage({
    type: messageTypes.RESPONSE,
    requestId: request.requestId,
    payload
  })
}

export const isMessage = message => {
  return (
    message?.protocol === messageProtocol &&
    message.version === messageProtocolVersion &&
    typeof message.type === 'string' &&
    typeof message.requestId === 'string' &&
    message.requestId.length > 0 &&
    message.payload !== null &&
    typeof message.payload === 'object' &&
    !Array.isArray(message.payload)
  )
}

export const sendMessageRequest = (sendMessage, request) => {
  return new Promise((resolve, reject) => {
    try {
      sendMessage(request, response => {
        const lastError = chrome.runtime.lastError

        if (lastError) {
          reject(new Error(lastError.message))
          return
        }

        if (
          !isMessage(response) ||
          response.type !== messageTypes.RESPONSE ||
          response.requestId !== request.requestId ||
          typeof response.payload.ok !== 'boolean'
        ) {
          reject(new Error('The receiver returned an invalid message response.'))
          return
        }

        if (!response.payload.ok) {
          reject(new Error(String(response.payload.error || 'The message request failed.')))
          return
        }

        resolve(response.payload.data)
      })
    } catch (error) {
      reject(error)
    }
  })
}
