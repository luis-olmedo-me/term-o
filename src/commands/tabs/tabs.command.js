import CommandDefinition from '@src/templates/CommandDefinition'

import { commandNames, commandTypes, helpSections } from '@src/constants/command.constants'
import { options, value } from '@src/helpers/validation-command.helpers'
import { tabsHandler } from './tabs.handler'

export default new CommandDefinition({
  name: commandNames.TABS,
  handler: tabsHandler
})
  .expect({
    name: 'list',
    abbreviation: 'l',
    type: commandTypes.BOOLEAN,
    helpSection: helpSections.ACTIONS,
    description: 'List all currently open tabs',
    validate: [
      options.allow(
        'incognito',
        'muted',
        'unmuted',
        'title',
        'url',
        'window-id',
        'group-id',
        'tab-id'
      )
    ]
  })
  .expect({
    name: 'open',
    abbreviation: 'o',
    type: commandTypes.BOOLEAN,
    helpSection: helpSections.ACTIONS,
    description: 'Open a new tab with the given URL',
    validate: [options.allow('wait', 'active', 'url'), options.mustHave('url')]
  })
  .expect({
    name: 'reload',
    abbreviation: 'r',
    type: commandTypes.BOOLEAN,
    helpSection: helpSections.ACTIONS,
    description: 'Reload a specific tab by its identifier',
    validate: [options.allow('wait', 'tab-id'), options.mustHave('tab-id')]
  })
  .expect({
    name: 'switch',
    abbreviation: 's',
    type: commandTypes.BOOLEAN,
    helpSection: helpSections.ACTIONS,
    description: 'Switch focus to a specific tab by its identifier',
    validate: [options.mustHave('tab-id')]
  })
  .expect({
    name: 'point',
    abbreviation: 'p',
    type: commandTypes.BOOLEAN,
    helpSection: helpSections.ACTIONS,
    description: 'Point the terminal to a specific tab by its identifier',
    validate: [options.mustHave('tab-id')]
  })
  .expect({
    name: 'close',
    abbreviation: 'c',
    type: commandTypes.BOOLEAN,
    helpSection: helpSections.ACTIONS,
    description: 'Close a specific tab by its identifier',
    validate: [options.mustHave('tab-id')]
  })
  .expect({
    name: 'current',
    abbreviation: 'C',
    type: commandTypes.BOOLEAN,
    helpSection: helpSections.ACTIONS,
    description: 'Show the currently active tab',
    validate: [options.requireNoOther]
  })
  .expect({
    name: 'pointing',
    abbreviation: 'P',
    type: commandTypes.BOOLEAN,
    helpSection: helpSections.ACTIONS,
    description: 'Show the tab currently targeted by the terminal',
    validate: [options.requireNoOther]
  })
  .expect({
    name: 'incognito',
    abbreviation: 'I',
    type: commandTypes.BOOLEAN,
    helpSection: helpSections.DETAILS,
    description: 'Specify whether to include incognito tabs',
    validate: [options.requireOneOf('list')]
  })
  .expect({
    name: 'title',
    abbreviation: 't',
    type: commandTypes.STRING,
    helpSection: helpSections.DETAILS,
    description: 'Specify a title filter',
    validate: [value.isRegExp, options.requireOneOf('list')]
  })
  .expect({
    name: 'url',
    abbreviation: 'u',
    type: commandTypes.STRING,
    helpSection: helpSections.DETAILS,
    description: 'Specify a valid URL or regex',
    validate: [
      options.requireOneOf('list', 'open'),
      options.when('open', [value.isURL]),
      options.when('list', [value.isRegExp])
    ]
  })
  .expect({
    name: 'muted',
    abbreviation: 'm',
    type: commandTypes.BOOLEAN,
    helpSection: helpSections.DETAILS,
    description: 'Specify whether to include muted tabs',
    validate: [options.requireOneOf('list'), options.conflictWith('unmuted')]
  })
  .expect({
    name: 'unmuted',
    abbreviation: 'M',
    type: commandTypes.BOOLEAN,
    helpSection: helpSections.DETAILS,
    description: 'Specify whether to include unmuted tabs',
    validate: [options.requireOneOf('list'), options.conflictWith('muted')]
  })
  .expect({
    name: 'wait',
    abbreviation: 'W',
    type: commandTypes.BOOLEAN,
    helpSection: helpSections.DETAILS,
    description: 'Specify whether to wait for action completion',
    validate: [options.requireOneOf('open', 'reload')]
  })
  .expect({
    name: 'active',
    abbreviation: 'a',
    type: commandTypes.BOOLEAN,
    helpSection: helpSections.DETAILS,
    description: 'Specify whether to use the current tab',
    validate: [options.requireOneOf('open')]
  })
  .expect({
    name: 'window-id',
    abbreviation: 'w',
    type: commandTypes.STRING,
    helpSection: helpSections.DETAILS,
    description: 'Specify a Window ID to apply the action',
    validate: [value.isRegExp, options.requireOneOf('list')]
  })
  .expect({
    name: 'group-id',
    abbreviation: 'g',
    type: commandTypes.STRING,
    helpSection: helpSections.DETAILS,
    description: 'Specify a Group ID to apply the action',
    validate: [value.isRegExp, options.requireOneOf('list')]
  })
  .expect({
    name: 'tab-id',
    abbreviation: 'i',
    type: commandTypes.STRING,
    helpSection: helpSections.DETAILS,
    description: 'Specify a Tab ID to apply the action',
    validate: [
      options.requireOneOf('list', 'reload', 'switch', 'point', 'close'),
      options.when('list', [value.isRegExp]),
      options.when('reload', [value.isTabId]),
      options.when('switch', [value.isTabId]),
      options.when('point', [value.isTabId]),
      options.when('close', [value.isTabId])
    ]
  })
