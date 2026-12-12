import processManager from '@src/libs/process-manager'
import CommandBase from '@src/templates/CommandBase'

import { getStorageValueRaw } from '@src/browser-api/storage.api'
import { storageNamespaces } from '@src/constants/storage.constants'
import { createHelpView } from '@src/helpers/command.helpers'

export const convertAddonsToCommands = addons => {
  const addonNames = addons.map(addon => addon.name)

  return addons.map(addon => {
    const commandBase = new CommandBase({
      name: addon.name,
      handler: async command => {
        const props = command.props

        if (props.help) return createHelpView(command)

        const code = await getStorageValueRaw(
          storageNamespaces.LOCAL,
          `addon_${addon.name}_handler`,
          null,
          false
        )
        const logs = await processManager.executeCode({ code, props, addonNames })

        command.clearLogs()
        command.log(...logs)
      }
    })

    addon.options.forEach(option => {
      commandBase.expect({
        name: option.name,
        abbreviation: option.abbreviation,
        type: option.type,
        description: option.description,
        defaultValue: option.defaultValue,
        helpSection: option.helpSection,
        repeatable: option.repeatable,
        validate: null
      })
    })

    return commandBase
  })
}
