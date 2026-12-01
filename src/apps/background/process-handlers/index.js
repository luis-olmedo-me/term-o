import dispatchTabEvent from './dispatch-tab-event.process'
import deleteTabsHistory from './delete-tabs-history.process'
import executeCommand from './execute-command.process'
import addQueueItem from './add-queue-item.process'
import claimNextQueueItem from './claim-next-queue-item.process'
import clearQueue from './clear-queue.process'
import deleteQueueItem from './delete-queue-item.process'
import getEvents from './get-events.process'
import getQueue from './get-queue.process'
import getFontsAvailable from './get-fonts-available.process'
import getCurrentTab from './get-current-tab.process'
import getStorageValue from './get-storage-value.process'
import getTab from './get-tab.process'
import getTabsSearch from './get-tabs-search.process'
import getTabsHistory from './get-tabs-history.process'
import getWindow from './get-window.process'
import importInjectableScripts from './import-injectable-scripts.process'
import dispatchToTab from './send-to-tab.process'
import setStorageValue from './set-storage-value.process'
import closeTab from './close-tab.process'
import createTab from './create-tab.process'
import reloadTab from './reload-tab.process'
import updateTab from './update-tab.process'
import updateWindow from './update-window.process'
import updateCommandProgress from './update-command-progress.process'
import updateQueueItem from './update-queue-item.process'

import { processNames } from '@src/constants/process.constants'

export default {
  [processNames.ADD_QUEUE_ITEM]: addQueueItem,
  [processNames.CLAIM_NEXT_QUEUE_ITEM]: claimNextQueueItem,
  [processNames.CLEAR_QUEUE]: clearQueue,
  [processNames.DELETE_QUEUE_ITEM]: deleteQueueItem,
  [processNames.DISPATCH_TAB_EVENT]: dispatchTabEvent,
  [processNames.SEND_TO_TAB]: dispatchToTab,
  [processNames.DELETE_TABS_HISTORY]: deleteTabsHistory,
  [processNames.EXECUTE_COMMAND]: executeCommand,
  [processNames.GET_EVENTS]: getEvents,
  [processNames.GET_FONTS_AVAILABLE]: getFontsAvailable,
  [processNames.GET_CURRENT_TAB]: getCurrentTab,
  [processNames.GET_STORAGE_VALUE]: getStorageValue,
  [processNames.GET_QUEUE]: getQueue,
  [processNames.GET_TAB]: getTab,
  [processNames.GET_TABS_SEARCH]: getTabsSearch,
  [processNames.GET_TABS_HISTORY]: getTabsHistory,
  [processNames.GET_WINDOW]: getWindow,
  [processNames.IMPORT_INJECTABLE_SCRIPTS]: importInjectableScripts,
  [processNames.CREATE_TAB]: createTab,
  [processNames.CLOSE_TAB]: closeTab,
  [processNames.RELOAD_TAB]: reloadTab,
  [processNames.SET_STORAGE_VALUE]: setStorageValue,
  [processNames.UPDATE_TAB]: updateTab,
  [processNames.UPDATE_COMMAND_PROGRESS]: updateCommandProgress,
  [processNames.UPDATE_QUEUE_ITEM]: updateQueueItem,
  [processNames.UPDATE_WINDOW]: updateWindow
}
