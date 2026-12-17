import processManager from '@src/libs/process-manager'

import { origins } from '@src/constants/command.constants'
import { storageKeys } from '@src/constants/storage.constants'
import { createHelpView } from '@src/helpers/command.helpers'
import { formatStyle, formatText } from '@src/helpers/format.helpers'
import { quotify, truncate } from '@src/helpers/string.helpers'
import { getThemeFromConfig } from '@src/helpers/themes.helpers'

export const styleHandler = async command => {
  const P = name => command.props[name]

  const tab = await processManager.getStorageValue({ key: storageKeys.TAB })
  const tabId = tab.id

  if (P`list`) {
    const config = await processManager.getStorageValue({ key: storageKeys.CONFIG })
    const themes = await processManager.getStorageValue({ key: storageKeys.THEMES })

    command.log(['"Searching element styles."'])
    const styledElement = await processManager.getElementStyles(tabId, {
      searchByXpath: P`xpath`,
      searchByProperty: P`style`,
      theme: getThemeFromConfig(config, themes)
    })

    const formattedStyles = formatStyle(styledElement)

    command.clearLogs()
    if (styledElement.styles.length) command.log(formattedStyles)
  }

  if (P`apply`) {
    const config = await processManager.getStorageValue({ key: storageKeys.CONFIG })
    const themes = await processManager.getStorageValue({ key: storageKeys.THEMES })

    const styledElement = await processManager.applyElementStyles(tabId, {
      searchByXpath: P`xpath`,
      styles: P`style`,
      theme: getThemeFromConfig(config, themes)
    })

    const formattedStyles = formatStyle(styledElement)

    command.log(formattedStyles)
  }

  if (P`color-pick`) {
    const isTermOpen = command.get('isTermOpen')
    const origin = command.get('origin')

    if (!isTermOpen) {
      throw 'Please make sure the terminal is open before attempting to pick a color.'
    }

    if (origin !== origins.MANUAL) {
      command.log(['"To proceed, you need to pick a color. Do you want to pick it now? (y/n)"'])
      const input = await processManager.requestInput()
      const formattedInput = formatText({ text: input })
      const truncatedInput = truncate(input, 30)
      const quotedInput = quotify(truncatedInput)

      command.log(formattedInput)
      if (input === 'n') throw 'Operation canceled by user.'
      if (input !== 'y') throw `Invalid input ${quotedInput}. Defaulting to cancellation.`
    }

    command.log(['"Pick a color."'])
    const color = await processManager.pickColor()
    const log = formatText({ text: color })

    command.clearLogs()
    command.log(log)
  }

  if (P`help`) createHelpView(command)
}
