import Brush from '@src/icons/Brush.icon'
import Export from '@src/icons/Export.icon'
import Graph from '@src/icons/Graph.icon'
import Import from '@src/icons/Import.icon'
import Restart from '@src/icons/Restart.icon'
import Thunder from '@src/icons/Thunder.icon'
import Watch from '@src/icons/Watch.icon'

import { toTitleCase } from '@src/helpers/string.helpers'
import { availableInputTypes } from './inputs.constants'
import {
  basicColorKeys,
  colorThemeKeys,
  defaultColorTheme,
  themeVariants
} from './themes.constants'

export const DEFAULT_CONTEXT = '{tbg:purple}{tab_id}{tbg:brightBlack}/{tbg:blue}{host}'

export const configIds = {
  FUNCTIONALITY: 'functionality',
  APPEARENCE: 'appearence',
  DATA: 'data'
}

export const configInputIds = {
  COPY_ON_SELECTION: 'copy-on-selection',
  SWITCH_TAB_AUTOMATICALLY: 'switch-tab-automatically',
  MAX_LINES_PER_COMMAND: 'max-lines-per-command',
  HISTORIAL_SIZE: 'historial-size',
  CONTEXT: 'status',
  FONT_FAMILY: 'font-family',
  THEME_NAME: 'theme-name',
  THEME_VARIANT: 'theme-variant',
  COLOR_ACCENT: 'color-accent',
  CLEAR_USER_DATA: 'clear-user-data',
  RESET_CONFIGURATION: 'reset-configuration',
  EXPORT_CONFIGURATION: 'export-configuration',
  IMPORT_CONFIGURATION: 'import-configuration',
  STATUS_INDICATOR: 'status-indicator',
  STATUS_BAR: 'status-bar', // FIXME: Remove it
  STATUS_LIGHT: 'status-light',
  LINE_TRUNCATION: 'line-truncation',
  ASSISTED_SELECTION: 'assisted-selection',
  CARET_SHAPE: 'caret-shape',
  COMMAND_SEPARATOR: 'command-separator'
}

export const statusIndicators = {
  DOT: 'dot',
  HALF_DOT: 'half-dot',
  NONE: 'none'
}

export const caretShapes = {
  BAR: 'bar',
  BLOCK: 'block',
  UNDERSCORE: 'underscore'
}

export const configDefaultValues = {
  [configInputIds.COPY_ON_SELECTION]: true,
  [configInputIds.SWITCH_TAB_AUTOMATICALLY]: true,
  [configInputIds.LINE_TRUNCATION]: false,
  [configInputIds.ASSISTED_SELECTION]: true,
  [configInputIds.MAX_LINES_PER_COMMAND]: 50,
  [configInputIds.HISTORIAL_SIZE]: 40,
  [configInputIds.CONTEXT]: DEFAULT_CONTEXT,
  [configInputIds.FONT_FAMILY]: 'Consolas',
  [configInputIds.CARET_SHAPE]: caretShapes.BAR,
  [configInputIds.THEME_NAME]: defaultColorTheme.name,
  [configInputIds.THEME_VARIANT]: themeVariants.FLAT,
  [configInputIds.COLOR_ACCENT]: colorThemeKeys.GREEN,
  [configInputIds.EXPORT_CONFIGURATION]: 'Export',
  [configInputIds.IMPORT_CONFIGURATION]: 'Import',
  [configInputIds.RESET_CONFIGURATION]: 'Reset',
  [configInputIds.CLEAR_USER_DATA]: 'Restore',
  [configInputIds.STATUS_INDICATOR]: statusIndicators.DOT,
  [configInputIds.STATUS_BAR]: true,
  [configInputIds.STATUS_LIGHT]: false,
  [configInputIds.COMMAND_SEPARATOR]: true
}

export const defaultConfigSections = [
  {
    id: configIds.FUNCTIONALITY,
    name: 'Functionality',
    description: 'Adjust how the terminal behaves and interacts with the browser.',
    Icon: Thunder,
    inputs: [
      {
        id: configInputIds.COPY_ON_SELECTION,
        name: 'Auto-copy selected text',
        description: 'Automatically copy highlighted text to the clipboard.',
        type: availableInputTypes.BOOLEAN,
        postFix: null,
        iconButton: null,
        options: [],
        validations: [],
        value: configDefaultValues[configInputIds.COPY_ON_SELECTION]
      },
      {
        id: configInputIds.SWITCH_TAB_AUTOMATICALLY,
        name: 'Sync terminal tab with UI tab change',
        description:
          'When switching or opening tabs in the browser, the terminal pointer updates to follow the active tab.',
        type: availableInputTypes.BOOLEAN,
        iconButton: null,
        postFix: null,
        options: [],
        validations: [],
        value: configDefaultValues[configInputIds.SWITCH_TAB_AUTOMATICALLY]
      },
      {
        id: configInputIds.LINE_TRUNCATION,
        name: 'Line truncation',
        description: 'Shortens long command lines with an ellipsis.',
        type: availableInputTypes.BOOLEAN,
        postFix: null,
        iconButton: null,
        options: [],
        validations: [],
        value: configDefaultValues[configInputIds.LINE_TRUNCATION]
      },
      {
        id: configInputIds.ASSISTED_SELECTION,
        name: 'Assisted selection',
        description: 'Automatically selects the full token or segment on click.',
        type: availableInputTypes.BOOLEAN,
        postFix: null,
        iconButton: null,
        options: [],
        validations: [],
        value: configDefaultValues[configInputIds.ASSISTED_SELECTION]
      },
      {
        id: configInputIds.COMMAND_SEPARATOR,
        name: 'Command separator',
        description: 'Defines whether to use a line between commands.',
        type: availableInputTypes.BOOLEAN,
        postFix: null,
        iconButton: null,
        options: [],
        validations: [],
        value: configDefaultValues[configInputIds.COMMAND_SEPARATOR]
      },
      {
        id: configInputIds.MAX_LINES_PER_COMMAND,
        name: 'Max visible lines in terminal',
        description:
          'Define how many lines are displayed in the terminal before older ones are trimmed.',
        type: availableInputTypes.NUMBER,
        iconButton: null,
        postFix: 'Lines',
        options: [],
        validations: [['is-between', 10, 1000]],
        value: configDefaultValues[configInputIds.MAX_LINES_PER_COMMAND]
      },
      {
        id: configInputIds.HISTORIAL_SIZE,
        name: 'Max command history size',
        description: 'Define how many commands will be remembered.',
        type: availableInputTypes.NUMBER,
        postFix: 'Commands',
        iconButton: null,
        options: [],
        validations: [['is-between', 10, 1000]],
        value: configDefaultValues[configInputIds.HISTORIAL_SIZE]
      },
      {
        id: configInputIds.STATUS_INDICATOR,
        name: 'Status indicator',
        description: 'Defines how the status indicator is shown in the terminal prompt.',
        type: availableInputTypes.SELECT,
        postFix: null,
        iconButton: null,
        options: [
          { id: statusIndicators.DOT, name: 'Dot' },
          { id: statusIndicators.HALF_DOT, name: 'Half Dot' },
          { id: statusIndicators.NONE, name: 'None' }
        ],
        validations: [],
        value: configDefaultValues[configInputIds.STATUS_INDICATOR]
      },
      {
        id: configInputIds.CONTEXT,
        name: 'Prompt Context',
        description:
          'Define a custom text to be displayed in the terminal prompt as context information.',
        type: availableInputTypes.TEXT_AREA,
        iconButton: null,
        postFix: null,
        options: [],
        validations: [],
        value: configDefaultValues[configInputIds.CONTEXT]
      }
    ]
  },
  {
    id: configIds.APPEARENCE,
    name: 'Appearence',
    description: 'Customize the visual appearance of the terminal, including font settings.',
    Icon: Brush,
    inputs: [
      {
        id: configInputIds.THEME_NAME,
        name: 'Theme',
        description: 'Prefered theme in color schemes.',
        type: availableInputTypes.THEME_SELECT,
        postFix: null,
        iconButton: null,
        options: [],
        validations: [],
        value: configDefaultValues[configInputIds.THEME_NAME]
      },
      {
        id: configInputIds.THEME_VARIANT,
        name: 'Theme Variant',
        description: 'Choose the visual style of components.',
        type: availableInputTypes.SELECT,
        postFix: null,
        iconButton: null,
        options: [
          { id: themeVariants.FLAT, name: 'Flat' },
          { id: themeVariants.OUTLINED, name: 'Outlined' }
        ],
        validations: [],
        value: configDefaultValues[configInputIds.THEME_VARIANT]
      },
      {
        id: configInputIds.COLOR_ACCENT,
        name: 'Accent Color',
        description: 'Select the primary accent color used in the interface.',
        type: availableInputTypes.COLOR_SELECT,
        postFix: null,
        iconButton: null,
        options: basicColorKeys.map(key => ({ id: key, name: toTitleCase(key) })),
        validations: [],
        value: configDefaultValues[configInputIds.COLOR_ACCENT]
      },
      {
        id: configInputIds.CARET_SHAPE,
        name: 'Caret Shape',
        description: 'Choose the visual style of the text cursor displayed while typing.',
        type: availableInputTypes.SELECT,
        postFix: null,
        iconButton: null,
        options: [
          { id: caretShapes.BAR, name: 'Bar' },
          { id: caretShapes.BLOCK, name: 'Block' },
          { id: caretShapes.UNDERSCORE, name: 'Underscore' }
        ],
        validations: [],
        value: configDefaultValues[configInputIds.CARET_SHAPE]
      },
      {
        id: configInputIds.FONT_FAMILY,
        name: 'Font Family',
        description: 'Specifies the font family used for displaying text in the terminal.',
        type: availableInputTypes.FONT_SELECT,
        postFix: null,
        iconButton: null,
        options: [],
        validations: [],
        value: configDefaultValues[configInputIds.FONT_FAMILY]
      },
      {
        id: configInputIds.STATUS_BAR,
        name: 'Status bar',
        description: 'Display the status bar in the terminal prompt.',
        type: availableInputTypes.BOOLEAN,
        postFix: null,
        iconButton: null,
        options: [],
        validations: [],
        value: configDefaultValues[configInputIds.STATUS_BAR]
      },
      {
        id: configInputIds.STATUS_LIGHT,
        name: 'Status light',
        description: 'Display the status light in the terminal prompt.',
        type: availableInputTypes.BOOLEAN,
        postFix: null,
        iconButton: null,
        options: [],
        validations: [],
        value: configDefaultValues[configInputIds.STATUS_LIGHT]
      }
    ]
  },
  {
    id: configIds.DATA,
    name: 'Data',
    description: 'Manage storage and configuration backups.',
    Icon: Graph,
    inputs: [
      {
        id: configInputIds.IMPORT_CONFIGURATION,
        name: 'Import Configuration',
        description:
          'Load a previously exported configuration file to restore your settings and terminal behavior.',
        type: availableInputTypes.BUTTON,
        postFix: null,
        iconButton: Import,
        options: [],
        validations: [],
        value: configDefaultValues[configInputIds.IMPORT_CONFIGURATION]
      },
      {
        id: configInputIds.EXPORT_CONFIGURATION,
        name: 'Export Configuration',
        description:
          'Generate a backup file containing all your current settings, customizations, and terminal preferences.',
        type: availableInputTypes.BUTTON,
        postFix: null,
        iconButton: Export,
        options: [],
        validations: [],
        value: configDefaultValues[configInputIds.EXPORT_CONFIGURATION]
      },
      {
        id: configInputIds.RESET_CONFIGURATION,
        name: 'Reset Preferences',
        description: `Restore UI and behavior settings. Your commands and events will not be affected.`,
        type: availableInputTypes.BUTTON_WARN,
        postFix: null,
        iconButton: Restart,
        options: [],
        validations: [],
        value: configDefaultValues[configInputIds.RESET_CONFIGURATION]
      },
      {
        id: configInputIds.CLEAR_USER_DATA,
        name: 'Factory Reset',
        description: 'This will erase all data and restore the app to its original state.',
        type: availableInputTypes.BUTTON_DANGER,
        postFix: null,
        iconButton: Watch,
        options: [],
        validations: [],
        value: configDefaultValues[configInputIds.CLEAR_USER_DATA]
      }
    ]
  }
]
