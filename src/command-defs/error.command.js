import CommandDefinition from '@src/models/CommandDefinition'

import { commandNames, commandTypes, helpSections } from '@src/constants/command.constants'
import { options } from '@src/helpers/validation-command.helpers'

export default new CommandDefinition({ name: commandNames.ERROR })
  .expect({
    name: 'create',
    abbreviation: 'c',
    type: commandTypes.BOOLEAN,
    helpSection: helpSections.ACTIONS,
    description: 'Create an error',
    validate: [options.mustHave('title')]
  })
  .expect({
    name: 'title',
    abbreviation: 't',
    type: commandTypes.STRING,
    helpSection: helpSections.DETAILS,
    description: 'Specify the title',
    validate: [options.requireOneOf('create')]
  })
