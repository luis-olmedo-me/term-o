import processManager from '@src/libs/process-manager'

import { configInputIds } from '@src/constants/config.constants'
import { storageKeys } from '@src/constants/storage.constants'
import { createHelpView } from '@src/helpers/command.helpers'
import { getConfigValueByInputId } from '@src/helpers/config.helpers'
import { formatNotification } from '@src/helpers/format.helpers'
import { cleanTabId } from '@src/helpers/tabs.helpers'

export const notifyHandler = async command => {
  const P = name => command.props[name]

  const tab = await processManager.getStorageValue({ key: storageKeys.TAB })
  let tabId = tab.id

  if (P`tab-id`) {
    command.log(['"Connecting to the tab."'])
    const newTabId = cleanTabId(P`tab-id`)
    const validTab = await processManager.getTab({ tabId: newTabId })

    tabId = validTab.id
  }

  if (P`create`) {
    const title = P`title`
    const message = P`message`
    const icon = P`icon`
    const color = P`color`

    const config = await processManager.getStorageValue({ key: storageKeys.CONFIG })
    const themes = await processManager.getStorageValue({ key: storageKeys.THEMES })

    const currentThemeName = getConfigValueByInputId(config, configInputIds.THEME_NAME)
    const currentTheme = themes.find(theme => theme.name === currentThemeName)

    const notification = await processManager.createNotification(tabId, {
      icon,
      title,
      message,
      color,
      theme: currentTheme
    })

    const log = formatNotification(notification)

    command.clearLogs()
    command.log(log)
  }

  if (P`help`) createHelpView(command)
}
