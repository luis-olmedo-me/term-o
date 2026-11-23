import processManager from '@src/libs/process-manager'

import { commandStatuses, origins } from '@src/constants/command.constants'
import { storageKeys } from '@src/constants/storage.constants'

export const clearHandler = async command => {
  const origin = command.get('origin')
  const commandList = command.get('commandList')

  if (origin !== origins.MANUAL)
    throw 'Clearing the terminal is only allowed through direct user interaction.'

  const queue = await processManager.getStorageValue({ key: storageKeys.QUEUE })

  const newQueue = queue.filter(
    ({ command }) =>
      !command ||
      command.status === commandStatuses.EXECUTING ||
      command.status === commandStatuses.IDLE
  )

  commandList.hideUntil(command.id)
  await processManager.setStorageValue({ key: storageKeys.QUEUE, value: newQueue })
}
