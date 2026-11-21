import dispatchTabEvent from './dispatch-tab-event.process'
import deleteTabsHistory from './delete-tabs-history.process'
import executeCommand from './execute-command.process'
import getEvents from './get-events.process'
import getFontsAvailable from './get-fonts-available.process'
import getStorageValue from './get-storage-value.process'
import getTab from './get-tab.process'
import getTabsHistory from './get-tabs-history.process'
import importInjectableScripts from './import-injectable-scripts.process'
import dispatchToTab from './send-to-tab.process'
import setStorageValue from './set-storage-value.process'

import { processNames } from '@src/constants/process.constants'

export default {
  [processNames.DISPATCH_TAB_EVENT]: dispatchTabEvent,
  [processNames.SEND_TO_TAB]: dispatchToTab,
  [processNames.DELETE_TABS_HISTORY]: deleteTabsHistory,
  [processNames.EXECUTE_COMMAND]: executeCommand,
  [processNames.GET_EVENTS]: getEvents,
  [processNames.GET_FONTS_AVAILABLE]: getFontsAvailable,
  [processNames.GET_STORAGE_VALUE]: getStorageValue,
  [processNames.GET_TAB]: getTab,
  [processNames.GET_TABS_HISTORY]: getTabsHistory,
  [processNames.IMPORT_INJECTABLE_SCRIPTS]: importInjectableScripts,
  [processNames.SET_STORAGE_VALUE]: setStorageValue
}
