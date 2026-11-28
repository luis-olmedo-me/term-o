import commandBases from '@src/commands'
import CommandParser from '@src/libs/command-parser/manual'

import { commandMessageTypes } from '@src/constants/command-messages.constants'
import { createMessage, sendMessageRequest } from '@src/helpers/message-transport.helpers'

export default async (resolve, reject, data, { sender }) => {
  const { commandId, line, tab, context, isTermOpen, origin, event } = data
  const extensionOrigin = chrome.runtime.getURL('')

  if (
    !sender.url?.startsWith(extensionOrigin) ||
    typeof commandId !== 'string' ||
    !commandId ||
    typeof line !== 'string' ||
    !tab ||
    typeof tab !== 'object' ||
    typeof context !== 'string' ||
    typeof origin !== 'string'
  ) {
    reject('Invalid offscreen command request.')
    return
  }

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

  resolve(commandList.toJSON({ flat: true }))
}
