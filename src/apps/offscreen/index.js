import commandBases from '@src/commands'
import CommandParser from '@src/libs/command-parser/manual'

import {
  commandMessageTypes,
  createCommandResponse,
  isCommandMessage
} from '@src/constants/command-messages.constants'
import { origins } from '@src/constants/command.constants'
import { storageKeys } from '@src/constants/storage.constants'
import { setUpHandlers } from '@src/helpers/process.helpers'
import processHandlers from './process-handlers'

const offscreenHandler = setUpHandlers(processHandlers)

chrome.runtime.onMessage.addListener(offscreenHandler)

const executeCommand = async ({ line, tab, context, isTermOpen }) => {
  const commandParser = new CommandParser(commandBases)
  const commandList = commandParser.read(line)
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
    origin: origins.MANUAL,
    event: null,
    commandList
  })

  await commandList.execute()

  return commandList.toJSON({ flat: true })
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!isCommandMessage(message) || message.type !== commandMessageTypes.RUN_COMMAND) return

  const extensionOrigin = chrome.runtime.getURL('')
  const { line, tab, context, isTermOpen } = message.payload

  if (
    !sender.url?.startsWith(extensionOrigin) ||
    message.commandId === null ||
    line !== 'url --get --host' ||
    !Number.isInteger(tab?.id) ||
    typeof context !== 'string'
  ) {
    sendResponse(
      createCommandResponse(message, { error: 'Invalid offscreen command request.' })
    )
    return
  }

  executeCommand({ line, tab, context, isTermOpen })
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
