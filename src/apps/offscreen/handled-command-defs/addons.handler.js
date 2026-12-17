import processManager from '@src/libs/process-manager'

import { commandNames, origins } from '@src/constants/command.constants'
import { storageKeys } from '@src/constants/storage.constants'
import { createHelpView } from '@src/helpers/command.helpers'
import { formatAddon, formatText } from '@src/helpers/format.helpers'
import { quotify, truncate } from '@src/helpers/string.helpers'

export const addonsHandler = async command => {
  const P = name => command.props[name]

  if (P`list`) {
    const addons = await processManager.getStorageValue({ key: storageKeys.ADDONS })
    const logs = addons.map(formatAddon)

    command.log(...logs)
  }

  if (P`upload`) {
    const origin = command.get('origin')
    const isTermOpen = command.get('isTermOpen')
    const addons = await processManager.getStorageValue({ key: storageKeys.ADDONS })

    if (!isTermOpen) {
      throw 'Please make sure the terminal is open before attempting to upload a file.'
    }

    if (origin !== origins.MANUAL) {
      command.log(['"To proceed, you need to upload a file. Do you want to upload it now? (y/n)"'])
      const input = await processManager.requestInput()
      const formattedInput = formatText({ text: input })
      const truncatedInput = truncate(input, 30)
      const quotedInput = quotify(truncatedInput)

      command.log(formattedInput)
      if (input === 'n') throw 'Operation canceled by user.'
      if (input !== 'y') throw `Invalid input ${quotedInput}. Defaulting to cancellation.`
    }

    // FIXME: A scheme validation should be added to the uploaded file to ensure it is a valid addon.
    command.log(['"Select a file to upload."'])
    const file = await processManager.uploadFile({ extensions: ['json'] })
    const newAddon = JSON.parse(file.content)

    const alreadyExists = addons.some(addon => addon.name === newAddon.name)
    const isDefault = Object.values(commandNames).includes(newAddon.name)

    if (alreadyExists) throw `The addon "${newAddon.name}" already exists.`
    if (isDefault)
      throw `The addon's name "${newAddon.name}" can not be taken by built-in commands.`

    const newAddons = addons.concat(newAddon)

    await processManager.setStorageValue({ key: storageKeys.ADDONS, value: newAddons })

    const log = formatAddon(newAddon)

    command.clearLogs()
    command.log(log)
  }

  if (P`delete`) {
    const name = P`name`

    const addons = await processManager.getStorageValue({ key: storageKeys.ADDONS })
    const addon = addons.find(addon => addon.name === name)

    if (!addon) throw `The addon "${name}" does not exist.`

    const newAddons = addons.filter(addon => addon.name !== name)

    await processManager.setStorageValue({ key: storageKeys.ADDONS, value: newAddons })

    const log = formatAddon(addon)

    command.log(log)
  }

  if (P`help`) createHelpView(command)
}
