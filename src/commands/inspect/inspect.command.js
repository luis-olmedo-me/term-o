import CommandDefinition from '@src/templates/CommandDefinition'

import { commandNames, commandTypes, helpSections } from '@src/constants/command.constants'
import { options, value } from '@src/helpers/validation-command.helpers'
import { inspectHandler } from './inspect.handler'

export default new CommandDefinition({
  name: commandNames.INSPECT,
  handler: inspectHandler
})
  .expect({
    name: 'read',
    abbreviation: 'r',
    type: commandTypes.BOOLEAN,
    helpSection: helpSections.ACTIONS,
    description: 'Read a variable from the global context of the Tab',
    validate: [
      options.allow('input', 'path', 'tab-id'),
      options.when('input', [options.mustHave('path')]),
      options.requireOneOf('path', 'input')
    ]
  })
  .expect({
    name: 'match',
    abbreviation: 'm',
    type: commandTypes.BOOLEAN,
    helpSection: helpSections.ACTIONS,
    description: 'Match a given query within an input value',
    validate: [options.mustHave('input', 'query')]
  })
  .expect({
    name: 'path',
    abbreviation: 'p',
    type: commandTypes.STRING,
    helpSection: helpSections.DETAILS,
    description: 'Specify a variable path',
    validate: [options.requireOneOf('read')]
  })
  .expect({
    name: 'tab-id',
    abbreviation: 'i',
    type: commandTypes.STRING,
    helpSection: helpSections.DETAILS,
    description: 'Specify a Tab ID to apply the action',
    validate: [value.isTabId, options.requireOneOf('read')]
  })
  .expect({
    name: 'query',
    abbreviation: 'q',
    type: commandTypes.STRING,
    helpSection: helpSections.DETAILS,
    description: 'Specify a regular expression to match within an input',
    validate: [value.isRegExp, options.requireOneOf('match')]
  })
  .expect({
    name: 'input',
    abbreviation: 'I',
    type: commandTypes.STRING,
    helpSection: helpSections.DETAILS,
    description: 'Specify a user input',
    validate: [options.requireOneOf('match', 'read'), options.when('read', [value.isJSON])]
  })
