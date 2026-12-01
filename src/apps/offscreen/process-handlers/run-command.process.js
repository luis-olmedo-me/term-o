import commandBases from '@src/commands'
import CommandParser from '@src/libs/command-parser/manual'
import processManager from '@src/libs/process-manager'

import { storageKeys } from '@src/constants/storage.constants'
import { convertAddonsToCommands } from '@src/helpers/addons.helpers'
import { debounce } from '@src/helpers/utils.helpers'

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

  const [aliases, addons] = await Promise.all([
    processManager.getStorageValue({ key: storageKeys.ALIASES }),
    processManager.getStorageValue({ key: storageKeys.ADDONS })
  ])

  const externalBases = convertAddonsToCommands(addons)
  const commandParser = new CommandParser(commandBases)

  commandParser.setAliases(aliases)
  commandParser.setExternalBases(externalBases)

  const commandList = commandParser.read(line)

  commandList.share({
    isTermOpen,
    context,
    origin,
    event,
    commandList
  })

  if (event) commandList.preloadParams(event.params)
  let sendProgressTimeoutId = null

  const sendProgress = async updatedCommandList => {
    try {
      await processManager.updateCommandProgress({
        commandId,
        command: updatedCommandList.toJSON({ flat: true })
      })
    } catch (error) {
      console.error('Unable to report command progress.', error)
    }
  }
  const debouncedSendProgress = debounce(sendProgress, 50)

  const onUpdate = updatedCommandList => {
    if (sendProgressTimeoutId) clearTimeout(sendProgressTimeoutId)
    sendProgressTimeoutId = debouncedSendProgress(updatedCommandList)
  }

  commandList.addEventListener('update', onUpdate)

  try {
    await commandList.execute()
  } finally {
    clearTimeout(sendProgressTimeoutId)
    commandList.removeEventListener('update', onUpdate)
  }

  resolve(commandList.toJSON({ flat: true }))
}
