import processManager from '@src/libs/process-manager'

import { getStorageNamespace, isStorageMatch } from '@offscreen/helpers/storage.helpers'
import { storageKeys } from '@src/constants/storage.constants'
import { createHelpView } from '@src/helpers/command.helpers'
import { formatStorageAsString, formatStorageProp, formatText } from '@src/helpers/format.helpers'
import { cleanTabId } from '@src/helpers/tabs.helpers'

export const storageHandler = async command => {
  const P = name => command.props[name]

  const tab = await processManager.getStorageValue({ key: storageKeys.TAB })
  let tabId = tab.id

  if (P`tab-id`) {
    command.log(['"Connecting to the tab."'])
    const newTabId = cleanTabId(P`tab-id`)
    const validTab = await processManager.getTab({ tabId: newTabId })

    tabId = validTab.id
  }

  if (P`list`) {
    const filters = P`data`

    command.log(['"Reading storage."'])
    const storage = await processManager.getStorage(tabId, {
      includeLocal: P`local`,
      includeSession: P`session`,
      includeCookies: P`cookie`
    })

    const storageFiltered = Object.entries(storage).filter(entry => isStorageMatch(filters, entry))

    const logs = P`see-json`
      ? formatStorageAsString({ storage: Object.fromEntries(storageFiltered), tabId: P`tab-id` })
      : storageFiltered.map(([key, value]) => formatStorageProp({ key, value, tabId: P`tab-id` }))

    command.clearLogs()
    command.log(...logs)
  }

  if (P`set`) {
    let storage = null
    const namespace = getStorageNamespace(P`local`, P`session`, P`cookie`)

    command.log(['"Applying changes in storage."'])
    for (const [key, value] of P`data`) {
      await processManager.setStorage(tabId, {
        namespace,
        key,
        value
      })

      storage = { ...storage, [key]: value }
    }

    const storageEntries = Object.entries(storage)

    command.clearLogs()
    const logs = P`see-json`
      ? formatStorageAsString({ storage, tabId: P`tab-id` })
      : storageEntries.map(([key, value]) => formatStorageProp({ key, value, tabId: P`tab-id` }))

    command.log(...logs)
  }

  if (P`get`) {
    const keySearh = P`key`

    command.log(['"Reading storage."'])
    const storage = await processManager.getStorage(tabId, {
      includeLocal: P`local`,
      includeSession: P`session`,
      includeCookies: P`cookie`
    })

    const storageFiltered = Object.entries(storage).filter(([key]) => keySearh === key)
    const hasFoundStorageValues = storageFiltered.length > 0

    if (!hasFoundStorageValues) throw `Storage key did not match any other key.`

    const logs = P`see-json`
      ? formatStorageAsString({ storage: Object.fromEntries(storageFiltered), tabId: P`tab-id` })
      : storageFiltered.map(([key, value]) => formatStorageProp({ key, value, tabId: P`tab-id` }))

    command.clearLogs()
    command.log(...logs)
  }

  if (P`copy`) {
    const text = P`input`
    const log = formatText({ text })

    await navigator.clipboard.writeText(text)

    command.log(log)
  }

  if (P`help`) createHelpView(command)
}
