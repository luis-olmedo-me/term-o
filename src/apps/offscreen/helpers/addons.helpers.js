import CommandDefinition from '@src/templates/CommandDefinition'

import { getStorageValue } from '@src/browser-api/storage.api'
import { storageNamespaces } from '@src/constants/storage.constants'
import { createHelpView } from '@src/helpers/command.helpers'

export const convertAddonsToCommandDefs = (addons, executeCode) => {
  const addonNames = addons.map(addon => addon.name)

  return addons.map(addon => {
    const commandDefinition = new CommandDefinition({
      name: addon.name,
      handler: async command => {
        const props = command.props

        if (props.help) return createHelpView(command)

        const code = await getStorageValue(`addon_${addon.name}_handler`, {
          definitions: { namespace: storageNamespaces.LOCAL, defaultValue: null }
        })
        const logs = await executeCode({ code, props, addonNames })

        command.clearLogs()
        command.log(...logs)
      }
    })

    addon.options.forEach(option => {
      commandDefinition.expect({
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

    return commandDefinition
  })
}
