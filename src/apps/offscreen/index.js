import commandBases from '@src/commands'
import CommandParser from '@src/libs/command-parser/manual'

import {
  commandMessageTypes,
  createCommandMessage,
  createCommandResponse,
  isCommandMessage
} from '@src/constants/command-messages.constants'
import { commandNames } from '@src/constants/command.constants'
import { storageKeys } from '@src/constants/storage.constants'
import { setUpHandlers } from '@src/helpers/process.helpers'
import processHandlers from './process-handlers'

const offscreenHandler = setUpHandlers(processHandlers)

chrome.runtime.onMessage.addListener(offscreenHandler)

const executeCommand = async ({ message, line, tab, context, isTermOpen, origin, event }) => {
  const commandParser = new CommandParser(commandBases)
  const commandList = commandParser.read(line)
  const isURLCommandList =
    commandList._nodes.length > 0 &&
    commandList._nodes.every(command => command.name === commandNames.URL)

  if (!isURLCommandList) throw new Error('The offscreen runner only accepts URL commands.')

  const storage = {
    get(key) {
      if (key === storageKeys.TAB) return tab

      throw new Error(`Storage key "${key}" is not available in this offscreen runner.`)
    }
  }

  commandList.share({
    storage,
    isTermOpen,
    context,
    origin,
    event,
    commandList
  })

  if (event) commandList.preloadParams(event.params)

  const sendProgress = async updatedCommandList => {
    try {
      await chrome.runtime.sendMessage(
        createCommandMessage({
          type: commandMessageTypes.COMMAND_PROGRESS,
          commandId: message.commandId,
          payload: { command: updatedCommandList.toJSON({ flat: true }) }
        })
      )
    } catch (error) {
      console.error('Unable to report URL command progress.', error)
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
  if (!isCommandMessage(message) || message.type !== commandMessageTypes.RUN_COMMAND) return

  const extensionOrigin = chrome.runtime.getURL('')
  const { line, tab, context, isTermOpen, origin, event } = message.payload

  if (
    !sender.url?.startsWith(extensionOrigin) ||
    message.commandId === null ||
    typeof line !== 'string' ||
    !tab ||
    typeof tab !== 'object' ||
    typeof context !== 'string' ||
    typeof origin !== 'string' ||
    (event !== null && typeof event !== 'object')
  ) {
    sendResponse(
      createCommandResponse(message, { error: 'Invalid offscreen command request.' })
    )
    return
  }

  executeCommand({ message, line, tab, context, isTermOpen, origin, event })
    .then(data => sendResponse(createCommandResponse(message, { data })))
    .catch(error =>
      sendResponse(
        createCommandResponse(message, {
          error: error instanceof Error ? error.message : String(error)
        })
      )
    )

  return true
})
