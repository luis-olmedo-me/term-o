import commandBases from '@src/commands'
import CommandParser from '@src/libs/command-parser/manual'

import { commandMessageTypes } from '@src/constants/command-messages.constants'
import {
  createMessage,
  createMessageResponse,
  isMessage,
  sendMessageRequest
} from '@src/helpers/message-transport.helpers'
import { setUpHandlers } from '@src/helpers/process.helpers'
import processHandlers from './process-handlers'

const offscreenHandler = setUpHandlers(processHandlers)

chrome.runtime.onMessage.addListener(offscreenHandler)

const executeCommand = async ({ commandId, line, context, isTermOpen, origin, event }) => {
  const commandParser = new CommandParser(commandBases)
  const commandList = commandParser.read(line)

  commandList.share({
    isTermOpen,
    context,
    origin,
    event,
    commandList
  })

  if (event) commandList.preloadParams(event.params)

  const sendProgress = async updatedCommandList => {
    try {
      const message = createMessage({
        type: commandMessageTypes.COMMAND_PROGRESS,
        payload: {
          commandId,
          command: updatedCommandList.toJSON({ flat: true })
        }
      })

      await sendMessageRequest(
        (request, callback) => chrome.runtime.sendMessage(request, callback),
        message
      )
    } catch (error) {
      console.error('Unable to report command progress.', error)
    }
  }

  commandList.addEventListener('update', sendProgress)

  try {
    await commandList.execute()
  } finally {
    commandList.removeEventListener('update', sendProgress)
  }

  return commandList.toJSON({ flat: true })
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!isMessage(message) || message.type !== commandMessageTypes.RUN_COMMAND) return

  const extensionOrigin = chrome.runtime.getURL('')
  const { commandId, line, tab, context, isTermOpen, origin, event } = message.payload

  if (
    !tab ||
    !sender.url?.startsWith(extensionOrigin) ||
    typeof commandId !== 'string' ||
    !commandId ||
    typeof line !== 'string' ||
    typeof tab !== 'object' ||
    typeof context !== 'string' ||
    typeof origin !== 'string'
  ) {
    sendResponse(createMessageResponse(message, { error: 'Invalid offscreen command request.' }))
    return
  }

  executeCommand({ commandId, line, tab, context, isTermOpen, origin, event })
    .then(data => sendResponse(createMessageResponse(message, { data })))
    .catch(error =>
      sendResponse(
        createMessageResponse(message, {
          error: error instanceof Error ? error.message : String(error)
        })
      )
    )

  return true
})
