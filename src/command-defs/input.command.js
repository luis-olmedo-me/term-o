import CommandDefinition from '@src/models/CommandDefinition'

import { commandNames, commandTypes, helpSections } from '@src/constants/command.constants'
import { options } from '@src/helpers/validation-command.helpers'

export default new CommandDefinition({ name: commandNames.INPUT }).expect({
  name: 'text',
  abbreviation: 't',
  type: commandTypes.BOOLEAN,
  helpSection: helpSections.ACTIONS,
  description: 'Request user input in terminal',
  validate: [options.requireNoOther]
})
