import processManager from '@src/libs/process-manager'

import { configInputIds } from '@src/constants/config.constants'
import { storageKeys } from '@src/constants/storage.constants'
import { createHelpView } from '@src/helpers/command.helpers'
import { getConfigValueByInputId } from '@src/helpers/config.helpers'
import { formatDomEvent, formatElement, formatGap, formatText } from '@src/helpers/format.helpers'
import { cleanTabId } from '@src/helpers/tabs.helpers'

export const domHandler = async command => {
  const P = name => command.props[name]

  const tab = await processManager.getStorageValue({ key: storageKeys.TAB })
  let tabId = tab.id

  if (P`tab-id`) {
    command.log(['"Connecting to the tab."'])
    const newTabId = cleanTabId(P`tab-id`)
    const validTab = await processManager.getTab({ tabId: newTabId })

    tabId = validTab.id
  }

  if (P`inject`) {
    command.log(['"Searching for element xpath."'])
    const element = await processManager.findDOMElement(tabId, {
      searchByXpath: P`xpath`,
      searchBelow: null,
      siblingIndex: null,
      parentIndex: null,
      childIndex: null
    })

    command.clearLogs()
    if (!element) return

    command.log(['"Injecting content."'])
    await processManager.injectHTML(tabId, {
      below: element.xpath,
      html: P`html`
    })

    const log = formatElement({
      ...element,
      tabId: P`tab-id`,
      xpath: P`see-xpath` ? element.xpath : null,
      textContent: P`see-content` ? element.textContent : null
    })

    command.clearLogs()
    command.log(log)
  }

  if (P`find`) {
    command.log(['"Searching for element xpath."'])
    const element = await processManager.findDOMElement(tabId, {
      searchByXpath: P`xpath`,
      searchBelow: P`below`,
      siblingIndex: P`sibling`,
      parentIndex: P`parent`,
      childIndex: P`child`
    })

    command.clearLogs()
    if (!element) return

    const log = formatElement({
      ...element,
      tabId: P`tab-id`,
      xpath: P`see-xpath` ? element.xpath : null,
      textContent: P`see-content` ? element.textContent : null
    })

    command.log(log)
  }

  if (P`create`) {
    command.log(['"Creating element."'])
    const element = await processManager.createElement(tabId, {
      tagName: P`tag`,
      below: P`below`,
      attributes: P`attr`
    })

    const log = formatElement({
      ...element,
      tabId: P`tab-id`,
      xpath: P`see-xpath` ? element.xpath : null,
      textContent: P`see-content` ? element.textContent : null
    })

    command.clearLogs()
    command.log(log)
  }

  if (P`search`) {
    command.log(['"Searching for element."'])
    const elements = await processManager.getDOMElements(tabId, {
      searchBelow: P`below`,
      searchByTag: P`tag`,
      searchByAttribute: P`attr`,
      searchByStyle: P`style`,
      searchByText: P`content`
    })

    const logs = elements.map(element =>
      formatElement({
        ...element,
        tabId: P`tab-id`,
        xpath: P`see-xpath` ? element.xpath : null,
        textContent: P`see-content` ? element.textContent : null
      })
    )

    command.clearLogs()
    command.log(...logs)
  }

  if (P`pick`) {
    const config = await processManager.getStorageValue({ key: storageKeys.CONFIG })
    const themes = await processManager.getStorageValue({ key: storageKeys.THEMES })

    const currentThemeName = getConfigValueByInputId(config, configInputIds.THEME_NAME)
    const currentTheme = themes.find(theme => theme.name === currentThemeName)
    let logs = []

    for (let index = 0; index < P`times`; index++) {
      command.log(['"Please click over the page to pick up an element."'])
      const element = await processManager.requestElement(tabId, { theme: currentTheme })
      const log = formatElement({
        ...element,
        tabId: P`tab-id`,
        xpath: P`see-xpath` ? element.xpath : null,
        textContent: P`see-content` ? element.textContent : null
      })

      command.log(log)
      logs = [...logs, log]
    }

    command.clearLogs()
    command.log(...logs)
  }

  if (P`measure`) {
    const xpathA = P`from`
    const xpathB = P`to`

    command.log(['"Measuring distance between given elements."'])
    const measure = await processManager.measure(tabId, {
      start: xpathA,
      end: xpathB
    })
    const log = formatGap(measure, xpathA, xpathB)

    command.clearLogs()
    command.log(log)
  }

  if (P`dispatch`) {
    const config = await processManager.getStorageValue({ key: storageKeys.CONFIG })
    const themes = await processManager.getStorageValue({ key: storageKeys.THEMES })

    const currentThemeName = getConfigValueByInputId(config, configInputIds.THEME_NAME)
    const currentTheme = themes.find(theme => theme.name === currentThemeName)

    const event = P`event-name`
    const xpath = P`xpath`
    const log = formatDomEvent({ event, xpath })

    command.log(['"Triggering DOM event."'])
    await processManager.triggerEvent(tabId, { xpath, event, theme: currentTheme })
    command.clearLogs()
    command.log(log)
  }

  if (P`selection`) {
    command.log(['"Reading tab."'])
    const selection = await processManager.readSelection(tabId)
    const log = formatText({ text: selection })

    command.clearLogs()
    command.log(log)
  }

  if (P`help`) createHelpView(command)
}
