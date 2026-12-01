import processManager from '@src/libs/process-manager'

import { origins } from '@src/constants/command.constants'

export const clearHandler = async command => {
  const origin = command.get('origin')
  const commandList = command.get('commandList')

  if (origin !== origins.MANUAL)
    throw 'Clearing the terminal is only allowed through direct user interaction.'

  commandList.hideUntil(command.id)
  await processManager.clearQueue()
}
