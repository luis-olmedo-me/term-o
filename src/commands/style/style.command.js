import CommandDefinition from '@src/templates/CommandDefinition'

import { commandNames, commandTypes, helpSections } from '@src/constants/command.constants'
import { array, options, value } from '@src/helpers/validation-command.helpers'
import { styleHandler } from './style.handler'

export default new CommandDefinition({
  name: commandNames.STYLE,
  handler: styleHandler
})
  .expect({
    name: 'list',
    abbreviation: 'l',
    type: commandTypes.BOOLEAN,
    helpSection: helpSections.ACTIONS,
    description: 'List CSS styles applied to elements matching the criteria',
    validate: [options.mustHave('style', 'xpath')]
  })
  .expect({
    name: 'apply',
    abbreviation: 'a',
    type: commandTypes.BOOLEAN,
    helpSection: helpSections.ACTIONS,
    description: 'Apply styles to elements matching the criteria',
    validate: [options.mustHave('style', 'xpath')]
  })
  .expect({
    name: 'color-pick',
    abbreviation: 'c',
    type: commandTypes.BOOLEAN,
    helpSection: helpSections.ACTIONS,
    description: 'Pick a color by clicking on the web page',
    validate: [options.requireNoOther]
  })
  .expect({
    name: 'xpath',
    type: commandTypes.STRING,
    abbreviation: 'x',
    helpSection: helpSections.DETAILS,
    description: 'Specify an XPath query',
    validate: [options.requireOneOf('apply', 'list')]
  })
  .expect({
    name: 'style',
    abbreviation: 'S',
    type: commandTypes.ARRAY,
    helpSection: helpSections.DETAILS,
    description: 'Specify a name-value style pair',
    repeatable: true,
    validate: [
      array.hasAllItemsAs(
        value.isArray,
        array.hasLengthBetween(1, 2),
        array.hasAllItemsAs(value.isString),
        array.hasItemAs(0, value.isSpaceForbidden)
      ),
      options.requireOneOf('xpath')
    ]
  })
