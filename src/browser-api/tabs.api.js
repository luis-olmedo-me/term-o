import { getWindow, updateWindow } from '@src/browser-api/windows.api'
import { overwriteError } from '@src/helpers/messages.helpers'
import { createInternalTab } from '@src/helpers/tabs.helpers'
import { delay, spreadIf } from '@src/helpers/utils.helpers'

export const getTabsSearch = async ({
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
}) => {
  const byTitleRegExp = byTitle && new RegExp(byTitle)
  const byUrlRegExp = byUrl && new RegExp(byUrl)
  const byWindowIdRegExp = byWindowId && new RegExp(byWindowId)
  const byGroupIdRegExp = byGroupId && new RegExp(byGroupId)
  const byTabIdRegExp = byTabId && new RegExp(byTabId)

  const tabs = await chrome.tabs
    .query({
      ...spreadIf(muted, { muted: true }),
      ...spreadIf(active, { active: true }),
      ...spreadIf(unmuted, { muted: false }),
      ...spreadIf(lastFocusedWindow, { lastFocusedWindow: true })
    })
    .catch(overwriteError)

  const filteredTabs = Array.from(tabs).filter(
    ({ windowId, groupId, id, title, url, incognito }) => {
      if (byIncognito && !incognito) return false
      if (byTitleRegExp && !byTitleRegExp.test(title)) return false
      if (byUrlRegExp && !byUrlRegExp.test(url)) return false
      if (byWindowIdRegExp && !byWindowIdRegExp.test(`W${windowId}`)) return false
      if (byGroupIdRegExp && !byGroupIdRegExp.test(`G${groupId}`)) return false
      if (byTabIdRegExp && !byTabIdRegExp.test(`T${id}`)) return false

      return true
    }
  )

  return filteredTabs.map(createInternalTab)
}

export const getTab = async ({ tabId }) => {
  const allTabs = await getTabsSearch({})
  const isValidTabId = allTabs.some(tab => tab.id === tabId)

  if (!isValidTabId) throw 'No tab id found.'

  const tab = await chrome.tabs.get(tabId).catch(overwriteError)

  return createInternalTab(tab)
}

export const getCurrentTab = async () => {
  const [tab] = await getTabsSearch({ active: true, lastFocusedWindow: true })

  if (tab) return createInternalTab(tab)
  const [defaultTab] = await getTabsSearch({})

  return createInternalTab(defaultTab)
}

export const createTab = async ({ url, active, wait }) => {
  let tab = await chrome.tabs.create({ url, active }).catch(overwriteError)

  if (wait) {
    while (tab.status !== 'complete') {
      await delay(100)
      tab = await getTab({ tabId: tab.id })
    }
  }

  return createInternalTab(tab)
}

export const switchOrCreateTab = async ({ url, active, wait }) => {
  const [foundTab] = await chrome.tabs.query({ url })

  if (foundTab) {
    const window = await getWindow({ windowId: foundTab.windowId })

    if (!window.focused) await updateWindow({ windowId: foundTab.windowId, focused: true })
    return updateTab({ tabId: foundTab.id, selected: true })
  }

  return createTab({ url, active, wait })
}

export const reloadTab = async ({ tabId, wait }) => {
  let tab = await getTab({ tabId })

  await chrome.tabs.reload(tab.id).catch(overwriteError)

  if (wait) {
    tab = await getTab({ tabId: tab.id })

    while (tab.status !== 'complete') {
      await delay(100)
      tab = await getTab({ tabId: tab.id })
    }
  }

  return createInternalTab(tab)
}

export const updateTab = async ({ tabId, selected }) => {
  const tab = await chrome.tabs
    .update(tabId, { ...spreadIf(selected, { selected: true }) })
    .catch(overwriteError)

  return createInternalTab(tab)
}

export const closeTab = async ({ tabId }) => {
  const tab = await chrome.tabs.remove(tabId).catch(overwriteError)

  return createInternalTab(tab)
}
