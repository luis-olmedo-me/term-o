import processManager from '@src/libs/process-manager'

import { storageKeys } from '@src/constants/storage.constants'
import { createHelpView } from '@src/helpers/command.helpers'
import { formatAlias } from '@src/helpers/format.helpers'

export const aliasHandler = async command => {
  const P = name => command.props[name]

  if (P`list`) {
    const aliases = await processManager.getStorageValue({ key: storageKeys.ALIASES })
    const logs = aliases.map(formatAlias)

    command.log(...logs)
  }

  if (P`add`) {
    const newAliases = P`alias`.map(([key, value]) => ({ key, value }))
    const currentAliases = await processManager.getStorageValue({ key: storageKeys.ALIASES })

    const duplicatedAlias = newAliases.find(newAlias =>
      currentAliases.some(alias => alias.key === newAlias.key)
    )

    if (duplicatedAlias) throw `The alias "${duplicatedAlias.key}" already exists.`

    const aliases = currentAliases.concat(newAliases)

    await processManager.setStorageValue({ key: storageKeys.ALIASES, value: aliases })

    const logs = newAliases.map(formatAlias)

    command.clearLogs()
    command.log(...logs)
  }

  if (P`delete`) {
    const key = P`name`

    const currentAliases = await processManager.getStorageValue({ key: storageKeys.ALIASES })
    const existingAlias = currentAliases.find(alias => alias.key === key)

    if (!existingAlias) throw `The alias "${key}" does not exist.`

    const newAliases = currentAliases.filter(alias => alias.key !== key)

    await processManager.setStorageValue({ key: storageKeys.ALIASES, value: newAliases })

    const log = formatAlias(existingAlias)

    command.log(log)
  }

  if (P`help`) createHelpView(command)
}
