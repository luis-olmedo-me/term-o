import { processNames } from '@src/constants/process.constants'
import { createWorkerProcessRequest } from './process-manager.helpers'

class ProcessManager {
  findDOMElement(
    tabId,
    { searchByXpath, searchBelow, siblingIndex, parentIndex, childIndex, appendXpath }
  ) {
    return createWorkerProcessRequest({
      type: processNames.FIND_DOM_ELEMENT,
      defaultResponse: null,
      tabId,
      data: { searchByXpath, searchBelow, siblingIndex, parentIndex, childIndex, appendXpath }
    })
  }

  getDOMElements(
    tabId,
    { searchBelow, searchByTag, searchByAttribute, searchByStyle, searchByText }
  ) {
    return createWorkerProcessRequest({
      type: processNames.GET_DOM_ELEMENTS,
      defaultResponse: [],
      tabId,
      data: { searchBelow, searchByTag, searchByAttribute, searchByStyle, searchByText }
    })
  }

  createElement(tabId, { tagName, below, attributes }) {
    return createWorkerProcessRequest({
      type: processNames.CREATE_ELEMENT,
      defaultResponse: null,
      tabId,
      data: { tagName, below, attributes }
    })
  }

  injectHTML(tabId, { below, html }) {
    return createWorkerProcessRequest({
      type: processNames.INJECT_HTML,
      defaultResponse: null,
      tabId,
      data: { below, html }
    })
  }

  getStorage(tabId, { includeLocal, includeSession, includeCookies }) {
    return createWorkerProcessRequest({
      type: processNames.GET_STORAGE,
      defaultResponse: {},
      tabId,
      data: { includeLocal, includeSession, includeCookies }
    })
  }

  setStorage(tabId, { namespace, key, value }) {
    return createWorkerProcessRequest({
      type: processNames.SET_STORAGE,
      defaultResponse: {},
      tabId,
      data: { namespace, key, value }
    })
  }

  getElementStyles(tabId, { searchByXpath, searchByProperty, theme }) {
    return createWorkerProcessRequest({
      type: processNames.GET_ELEMENT_STYLES,
      defaultResponse: [],
      tabId,
      data: { searchByXpath, searchByProperty, theme }
    })
  }

  applyElementStyles(tabId, { searchByXpath, styles, theme }) {
    return createWorkerProcessRequest({
      type: processNames.APPLY_ELEMENT_STYLES,
      defaultResponse: [],
      tabId,
      data: { searchByXpath, styles, theme }
    })
  }

  uploadFile({ extensions }) {
    return createWorkerProcessRequest({
      type: processNames.UPLOAD_FILE,
      defaultResponse: {},
      tabId: null,
      data: { extensions }
    })
  }

  pickColor() {
    return createWorkerProcessRequest({
      type: processNames.PICK_COLOR,
      defaultResponse: null,
      tabId: null,
      data: null
    })
  }

  requestInput() {
    return createWorkerProcessRequest({
      type: processNames.REQUEST_INPUT,
      defaultResponse: '',
      tabId: null,
      data: null
    })
  }

  requestElement(tabId, { theme }) {
    return createWorkerProcessRequest({
      type: processNames.REQUEST_ELEMENT,
      defaultResponse: '',
      tabId,
      data: { theme }
    })
  }

  measure(tabId, { start, end }) {
    return createWorkerProcessRequest({
      type: processNames.MEASURE,
      defaultResponse: '',
      tabId,
      data: { start, end }
    })
  }

  triggerEvent(tabId, { xpath, event, theme }) {
    return createWorkerProcessRequest({
      type: processNames.TRIGGER_EVENT,
      defaultResponse: null,
      tabId,
      data: { xpath, event, theme }
    })
  }

  readSelection(tabId) {
    return createWorkerProcessRequest({
      type: processNames.READ_SELECTION,
      defaultResponse: null,
      tabId,
      data: null
    })
  }

  createNotification(tabId, { title, message, theme, color, icon }) {
    return createWorkerProcessRequest({
      type: processNames.CREATE_NOTIFICATION,
      defaultResponse: {},
      tabId,
      data: { title, message, theme, color, icon }
    })
  }

  readPath(tabId, { path }) {
    return createWorkerProcessRequest({
      type: processNames.READ_VARIABLE,
      defaultResponse: '',
      tabId,
      data: { path }
    })
  }

  changeUrl(tabId, { url }) {
    return createWorkerProcessRequest({
      type: processNames.CHANGE_URL,
      defaultResponse: null,
      tabId,
      data: { url }
    })
  }

  executeCode({ code, props, addonNames }) {
    return createWorkerProcessRequest({
      type: processNames.EXECUTE_CODE,
      defaultResponse: {},
      data: { code, props, addonNames }
    })
  }

  getQueue() {
    return createWorkerProcessRequest({
      type: processNames.GET_QUEUE,
      defaultResponse: [],
      data: null
    })
  }

  claimQueueItem({ queueId, executionId }) {
    return createWorkerProcessRequest({
      type: processNames.CLAIM_QUEUE_ITEM,
      defaultResponse: null,
      data: { queueId, executionId }
    })
  }

  addQueueItem({ line, origin, tab, event = null }) {
    return createWorkerProcessRequest({
      type: processNames.ADD_QUEUE_ITEM,
      defaultResponse: null,
      data: { line, origin, tab, event }
    })
  }

  queueChanged({ isTermOpen }) {
    return createWorkerProcessRequest({
      type: processNames.QUEUE_CHANGED,
      defaultResponse: null,
      data: { isTermOpen }
    })
  }

  updateTermOpenState({ isTermOpen }) {
    return createWorkerProcessRequest({
      type: processNames.UPDATE_TERM_OPEN_STATE,
      defaultResponse: null,
      data: { isTermOpen }
    })
  }

  cancelCurrentQueueItem() {
    return createWorkerProcessRequest({
      type: processNames.CANCEL_CURRENT_QUEUE_ITEM,
      defaultResponse: false,
      data: null
    })
  }

  retryQueueItem({ queueId }) {
    return createWorkerProcessRequest({
      type: processNames.RETRY_QUEUE_ITEM,
      defaultResponse: false,
      data: { queueId }
    })
  }

  updateQueueItem({ queueId, executionId, value }) {
    const data = executionId
      ? { queueId, executionId, value }
      : { queueId, value }

    return createWorkerProcessRequest({
      type: processNames.UPDATE_QUEUE_ITEM,
      defaultResponse: null,
      data
    })
  }

  deleteQueueItem({ queueId }) {
    return createWorkerProcessRequest({
      type: processNames.DELETE_QUEUE_ITEM,
      defaultResponse: null,
      data: { queueId }
    })
  }

  clearQueue() {
    return createWorkerProcessRequest({
      type: processNames.CLEAR_QUEUE,
      defaultResponse: [],
      data: null
    })
  }

  runCommandInOffscreen({ commandId, line, origin, tab, context, isTermOpen, event }) {
    return createWorkerProcessRequest({
      type: processNames.RUN_COMMAND,
      defaultResponse: null,
      data: { commandId, line, origin, tab, context, isTermOpen, event }
    })
  }

  updateCommandProgress({ commandId, executionId, command }) {
    const data = executionId
      ? { commandId, executionId, command }
      : { commandId, command }

    return createWorkerProcessRequest({
      type: processNames.UPDATE_COMMAND_PROGRESS,
      defaultResponse: null,
      data
    })
  }

  getFontsAvailable() {
    return createWorkerProcessRequest({
      type: processNames.GET_FONTS_AVAILABLE,
      defaultResponse: [],
      data: null
    })
  }

  getEvents() {
    return createWorkerProcessRequest({
      type: processNames.GET_EVENTS,
      defaultResponse: [],
      data: null
    })
  }

  getStorageValue({ key }) {
    return createWorkerProcessRequest({
      type: processNames.GET_STORAGE_VALUE,
      defaultResponse: null,
      data: { key }
    })
  }

  setStorageValue({ key, value }) {
    return createWorkerProcessRequest({
      type: processNames.SET_STORAGE_VALUE,
      defaultResponse: null,
      data: { key, value }
    })
  }

  getTabsSearch({
    muted,
    unmuted,
    active,
    lastFocusedWindow,
    byIncognito,
    byTitle,
    byUrl,
    byWindowId,
    byGroupId,
    byTabId
  }) {
    return createWorkerProcessRequest({
      type: processNames.GET_TABS_SEARCH,
      defaultResponse: [],
      data: {
        muted,
        unmuted,
        active,
        lastFocusedWindow,
        byIncognito,
        byTitle,
        byUrl,
        byWindowId,
        byGroupId,
        byTabId
      }
    })
  }

  getTab({ tabId }) {
    return createWorkerProcessRequest({
      type: processNames.GET_TAB,
      defaultResponse: null,
      data: { tabId }
    })
  }

  getCurrentTab() {
    return createWorkerProcessRequest({
      type: processNames.GET_CURRENT_TAB,
      defaultResponse: null,
      data: null
    })
  }

  createTab({ url, active, wait }) {
    return createWorkerProcessRequest({
      type: processNames.CREATE_TAB,
      defaultResponse: null,
      data: { url, active, wait }
    })
  }

  reloadTab({ tabId, wait }) {
    return createWorkerProcessRequest({
      type: processNames.RELOAD_TAB,
      defaultResponse: null,
      data: { tabId, wait }
    })
  }

  updateTab({ tabId, selected }) {
    return createWorkerProcessRequest({
      type: processNames.UPDATE_TAB,
      defaultResponse: null,
      data: { tabId, selected }
    })
  }

  closeTab({ tabId }) {
    return createWorkerProcessRequest({
      type: processNames.CLOSE_TAB,
      defaultResponse: null,
      data: { tabId }
    })
  }

  getWindow({ windowId }) {
    return createWorkerProcessRequest({
      type: processNames.GET_WINDOW,
      defaultResponse: null,
      data: { windowId }
    })
  }

  updateWindow({ windowId, focused }) {
    return createWorkerProcessRequest({
      type: processNames.UPDATE_WINDOW,
      defaultResponse: null,
      data: { windowId, focused }
    })
  }

  getTabsHistory({ byTitle, byUrl, startTime, maxResults, endTime }) {
    return createWorkerProcessRequest({
      type: processNames.GET_TABS_HISTORY,
      defaultResponse: [],
      data: { byTitle, byUrl, startTime, maxResults, endTime }
    })
  }

  deleteTabsHistory({ startTime, endTime }) {
    return createWorkerProcessRequest({
      type: processNames.DELETE_TABS_HISTORY,
      defaultResponse: null,
      data: { startTime, endTime }
    })
  }

  dispathTabEvent({ event, params }) {
    return createWorkerProcessRequest({
      type: processNames.DISPATCH_TAB_EVENT,
      defaultResponse: null,
      data: { event, params }
    })
  }

  importInjectableScripts() {
    return createWorkerProcessRequest({
      type: processNames.IMPORT_INJECTABLE_SCRIPTS,
      defaultResponse: null,
      data: null
    })
  }
}

export const processManager = new ProcessManager()
