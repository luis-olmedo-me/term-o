import { createUUIDv4 } from '@src/helpers/utils.helpers'

export const commandProtocol = 'term-o:commands'
export const commandProtocolVersion = 1

export const commandMessageTypes = {
  QUEUE_ENQUEUE: 'queue-enqueue',
  QUEUE_GET_NEXT: 'queue-get-next',
  QUEUE_UPDATE: 'queue-update',
  RUN_COMMAND: 'run-command',
  COMMAND_PROGRESS: 'command-progress',
  COMMAND_COMPLETE: 'command-complete',
  COMMAND_FAILED: 'command-failed',
  RESPONSE: 'response'
}

export const commandMessageRoutes = {
  [commandMessageTypes.QUEUE_ENQUEUE]: ['sidepanel', 'background'],
  [commandMessageTypes.QUEUE_GET_NEXT]: ['offscreen', 'background'],
  [commandMessageTypes.QUEUE_UPDATE]: ['offscreen', 'background'],
  [commandMessageTypes.RUN_COMMAND]: ['background', 'offscreen'],
  [commandMessageTypes.COMMAND_PROGRESS]: ['offscreen', 'background'],
  [commandMessageTypes.COMMAND_COMPLETE]: ['offscreen', 'background'],
  [commandMessageTypes.COMMAND_FAILED]: ['offscreen', 'background']
}

const isMessageType = type => Object.values(commandMessageTypes).includes(type)

export const createCommandMessage = ({
  type,
  commandId = null,
  requestId = createUUIDv4(),
  payload = {}
}) => {
  if (!isMessageType(type)) throw new TypeError(`Unknown command message type: ${type}`)
  if (typeof requestId !== 'string' || !requestId) {
    throw new TypeError('Command messages require a requestId.')
  }
  if (commandId !== null && (typeof commandId !== 'string' || !commandId)) {
    throw new TypeError('commandId must be a non-empty string or null.')
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new TypeError('Command message payloads must be objects.')
  }

  return {
    protocol: commandProtocol,
    version: commandProtocolVersion,
    type,
    requestId,
    commandId,
    payload
  }
}

export const createCommandResponse = (request, { data = null, error = null } = {}) => {
  return createCommandMessage({
    type: commandMessageTypes.RESPONSE,
    requestId: request.requestId,
    commandId: request.commandId,
    payload: { ok: error === null, data, error }
  })
}

export const isCommandMessage = message => {
  return (
    message?.protocol === commandProtocol &&
    message.version === commandProtocolVersion &&
    isMessageType(message.type) &&
    typeof message.requestId === 'string' &&
    (message.commandId === null || typeof message.commandId === 'string') &&
    message.payload !== null &&
    typeof message.payload === 'object' &&
    !Array.isArray(message.payload)
  )
}
