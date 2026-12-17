import CommandDefinition from '@src/templates/CommandDefinition'

import { commandNames, commandTypes, helpSections } from '@src/constants/command.constants'
import { tabEventDefinitions } from '@src/constants/options.constants'
import { array, options, value } from '@src/helpers/validation-command.helpers'
import { eventsHandler } from './events.handler'

export default new CommandDefinition({
  name: commandNames.EVENTS,
  handler: eventsHandler
})
  .expect({
    name: 'register',
    abbreviation: 'r',
    type: commandTypes.BOOLEAN,
    helpSection: helpSections.ACTIONS,
    description: 'Register a new command for future execution',
    validate: [options.allow('debounce', 'event'), options.mustHave('event')]
  })
  .expect({
    name: 'list',
    abbreviation: 'l',
    type: commandTypes.BOOLEAN,
    helpSection: helpSections.ACTIONS,
    description: 'List all registered events',
    validate: [options.requireNoOther]
  })
  .expect({
    name: 'delete',
    abbreviation: 'd',
    type: commandTypes.BOOLEAN,
    helpSection: helpSections.ACTIONS,
    description: 'Delete a registered event by its identifier',
    validate: [options.mustHave('event-id')]
  })
  .expect({
    name: 'event-id',
    abbreviation: 'E',
    type: commandTypes.STRING,
    helpSection: helpSections.DETAILS,
    description: 'Specify the event identifier',
    validate: [options.requireOneOf('delete')]
  })
  .expect({
    name: 'debounce',
    abbreviation: 'D',
    type: commandTypes.NUMBER,
    helpSection: helpSections.DETAILS,
    description: 'Specify the debounce time (ms) for the event',
    validate: [value.isPositiveWithZero, value.isInteger, options.requireOneOf('register')],
    defaultValue: 80
  })
  .expect({
    name: 'event',
    abbreviation: 'e',
    type: commandTypes.ARRAY,
    helpSection: helpSections.DETAILS,
    description: 'Specify a type-url-command event tuple',
    repeatable: true,
    validate: [
      array.hasAllItemsAs(
        value.isArray,
        array.hasLength(3),
        array.hasItemAs(0, value.isAnyMatchOf(tabEventDefinitions)),
        array.hasItemAs(1, value.isURL),
        array.hasAllItemsAs(value.isString)
      ),
      options.requireOneOf('register')
    ]
  })
