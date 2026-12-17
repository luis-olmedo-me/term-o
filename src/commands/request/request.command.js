import CommandDefinition from '@src/templates/CommandDefinition'

import { commandNames, commandTypes, helpSections } from '@src/constants/command.constants'
import { responseFormatSupported } from '@src/constants/options.constants'
import { array, options, value } from '@src/helpers/validation-command.helpers'
import { requestHandler } from './request.handler'

export default new CommandDefinition({
  name: commandNames.REQUEST,
  handler: requestHandler
})
  .expect({
    name: 'fetch',
    abbreviation: 'f',
    type: commandTypes.BOOLEAN,
    helpSection: helpSections.ACTIONS,
    description: 'Start an API request',
    validate: [
      options.allow('headers', 'method', 'payload', 'read-as', 'url'),
      options.mustHave('url')
    ]
  })
  .expect({
    name: 'headers',
    abbreviation: 'H',
    type: commandTypes.ARRAY,
    helpSection: helpSections.DETAILS,
    description: 'Specify the request headers',
    repeatable: true,
    validate: [
      array.hasAllItemsAs(
        value.isArray,
        array.hasLength(2),
        array.hasAllItemsAs(value.isString),
        array.hasItemAs(0, value.isSpaceForbidden)
      ),
      options.requireOneOf('fetch')
    ]
  })
  .expect({
    name: 'payload',
    abbreviation: 'p',
    type: commandTypes.STRING,
    helpSection: helpSections.DETAILS,
    description: 'Specify the request payload',
    validate: [value.isJSON, options.requireOneOf('fetch')]
  })
  .expect({
    name: 'method',
    abbreviation: 'm',
    type: commandTypes.STRING,
    helpSection: helpSections.DETAILS,
    description: 'Specify an HTTP method',
    defaultValue: 'GET',
    validate: [options.requireOneOf('fetch')]
  })
  .expect({
    name: 'url',
    abbreviation: 'u',
    type: commandTypes.STRING,
    helpSection: helpSections.DETAILS,
    description: 'Specify a valid URL',
    validate: [value.isURL, options.requireOneOf('fetch')]
  })
  .expect({
    name: 'read-as',
    abbreviation: 'r',
    type: commandTypes.STRING,
    helpSection: helpSections.DETAILS,
    description: 'Specify how the response should be read',
    validate: [value.isAnyOf(responseFormatSupported), options.requireOneOf('fetch')],
    defaultValue: 'json'
  })
