import processManager from '@src/libs/process-manager'

import { storageKeys } from '@src/constants/storage.constants'
import { createHelpView } from '@src/helpers/command.helpers'
import { formatTab } from '@src/helpers/format.helpers'
import { cleanTabId } from '@src/helpers/tabs.helpers'

export const tabsHandler = async command => {
  const P = name => command.props[name]

  const tab = await processManager.getStorageValue({ key: storageKeys.TAB })
  let tabId = tab.id

  if (P`tab-id`) {
    command.log(['"Connecting to the tab."'])
    const newTabId = cleanTabId(P`tab-id`)
    const validTab = await processManager.getTab({ tabId: newTabId })

    tabId = validTab.id
  }

  if (P`reload`) {
    if (P`wait`) command.log(['"Please wait while the page is loading."'])
    const tab = await processManager.reloadTab({ tabId, wait: P`wait` })
    const log = formatTab(tab)

    command.clearLogs()
    command.log(log)
  }

  if (P`point`) {
    const tab = await processManager.getTab({ tabId })
    const log = formatTab(tab)

    await processManager.setStorageValue({ key: storageKeys.TAB, value: tab })

    command.clearLogs()
    command.log(log)
  }

  if (P`switch`) {
    const tab = await processManager.getTab({ tabId })
    const window = await processManager.getWindow({ windowId: tab.windowId })

    if (!window.focused) {
      await processManager.updateWindow({ windowId: tab.windowId, focused: true })
    }
    await processManager.updateTab({ tabId: tab.id, selected: true })

    const log = formatTab(tab)

    command.clearLogs()
    command.log(log)
  }

  if (P`close`) {
    const tab = await processManager.getTab({ tabId })
    const log = formatTab(tab)

    await processManager.closeTab({ tabId })

    command.clearLogs()
    command.log(log)
  }

  if (P`open`) {
    if (P`wait`) command.log(['"Please wait while the page is loading."'])
    const tab = await processManager.createTab({
      url: P`url`,
      active: P`active`,
      wait: P`wait`
    })

    const log = formatTab(tab, P`url`)

    command.clearLogs()
    command.log(log)
  }

  if (P`current`) {
    const tab = await processManager.getCurrentTab()
    const log = formatTab(tab)

    command.log(log)
  }

  if (P`pointing`) {
    const tab = await processManager.getTab({ tabId })
    const log = formatTab(tab)

    command.log(log)
  }

  if (P`list`) {
    const tabs = await processManager.getTabsSearch({
      muted: P`muted`,
      unmuted: P`unmuted`,
      byIncognito: P`incognito`,
      byTitle: P`title`,
      byUrl: P`url`,
      byWindowId: P`window-id`,
      byGroupId: P`group-id`,
      byTabId: P`tab-id`
    })
    const logs = tabs.map(formatTab)

    command.clearLogs()
    command.log(...logs)
  }

  if (P`help`) createHelpView(command)
}
