import EventListener from '@src/templates/EventListener'

import { getStorageValue, setStorageValue } from '@src/browser-api/storage.api'
import {
  storageDefs,
  storageDefsNonExportables,
  storageKeysNonExportables,
  storageKeysNonResetables
} from '@src/constants/storage.constants'
import { download, readFileContent } from '@src/helpers/file.helpers'
import { getStorageDefs } from '@src/helpers/storage.helpers'
import { safeJsonParse } from '@src/helpers/utils.helpers'
import { safeDecompress } from '@src/helpers/zip.helpers'
import { compressToUTF16, decompressFromUTF16 } from 'lz-string'

export class Storage extends EventListener {
  constructor() {
    super()

    this.initiated = false
    this.values = storageDefs.reduce((values, { key, defaultValue }) => {
      const storageValue = { value: defaultValue, updatedAt: null }

      return { ...values, [key]: storageValue }
    }, {})
  }

  async init() {
    const applyChangesRef = this.applyChanges.bind(this)
    const promises = storageDefs.map(({ key }) => {
      return getStorageValue(key, { useState: true }).then(result => this.setState(key, result))
    })

    await Promise.all(promises)

    chrome.storage.onChanged.addListener(applyChangesRef)

    this.initiated = true
    this.dispatchEvent('init', this)
  }

  getState(storageKey) {
    return this.values[storageKey]
  }

  setState(storageKey, newState) {
    const isNewer = newState.updatedAt >= this.values[storageKey].updatedAt
    const isDifferent = newState.raw !== this.values[storageKey].raw

    if (isNewer && isDifferent) {
      this.values[storageKey] = newState
    }

    return isNewer && isDifferent
  }

  get(storageKey) {
    return this.getState(storageKey).value
  }

  async set(storageKey, newValue) {
    if (storageKey in this.values) {
      const state = this.getState(storageKey)
      const value = typeof newValue === 'function' ? newValue(state.value) : newValue

      const updatedState = await setStorageValue(storageKey, value)

      this.setState(storageKey, updatedState)

      return updatedState
    }
  }

  applyChanges(changes) {
    for (let [storageKey, { newValue: compressedValue }] of Object.entries(changes)) {
      if (!(storageKey in this.values)) return
      const { json } = getStorageDefs(storageKey)

      const decompressedState = decompressFromUTF16(compressedValue)
      const state = json ? JSON.parse(decompressedState) : decompressedState

      const wasUpdated = this.setState(storageKey, { ...state, raw: decompressedState })

      if (!wasUpdated) return false
      this.dispatchEvent(storageKey, this)
    }
  }

  reset() {
    storageDefs.forEach(({ key, defaultValue }) => {
      const canReset = !storageKeysNonResetables.includes(key)

      if (canReset) this.set(key, defaultValue)
    })
  }

  export() {
    const exportables = storageDefsNonExportables.reduce((exportable, { key }) => {
      const state = this.getState(key)

      return { ...exportable, [key]: state.value }
    }, {})

    const exportableString = JSON.stringify(exportables)

    download('term-o-export.termo.txt', compressToUTF16(exportableString))
  }

  async import(file) {
    const content = await readFileContent(file)
    if (content === null) throw 'File does not contain anything readable'

    const decompressedJsonString = safeDecompress(content)
    if (decompressedJsonString === null) throw 'Failed to decompress the file content'

    const json = safeJsonParse(decompressedJsonString)
    if (json === null) throw 'Failed to read the file content'

    Object.entries(json).forEach(([key, value]) => {
      const canExport = !storageKeysNonExportables.includes(key)

      if (canExport) this.set(key, value)
    })
  }
}
