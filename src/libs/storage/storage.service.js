import EventListener from '@src/templates/EventListener'
import StorageSimple from '@src/templates/StorageSimple'

import { getStorageValueRaw, setStorageValueRaw } from '@src/browser-api/storage.api'
import {
  storageKeysNonExportables,
  storageKeysNonResetables,
  storageValues
} from '@src/constants/storage.constants'
import { download, readFileContent } from '@src/helpers/file.helpers'
import { safeJsonParse } from '@src/helpers/utils.helpers'
import { safeDecompress } from '@src/helpers/zip.helpers'
import { compressToUTF16, decompressFromUTF16 } from 'lz-string'

export class Storage extends EventListener {
  constructor() {
    super()

    this.initiated = false
    this.handleStorageChangesRef = this.handleStorageChanges.bind(this)
    this.values = storageValues.reduce((values, { key, defaultValue, namespace, json }) => {
      const storageValue = { value: defaultValue, updatedAt: null }
      const props = { key, namespace, json, storageValue }

      return {
        ...values,
        [key]: new StorageSimple(this, props)
      }
    }, {})
  }

  async init() {
    const promises = storageValues.map(({ namespace, key, defaultValue, json }) => {
      const defaultStorageValue = { value: defaultValue, updatedAt: null }

      return getStorageValueRaw(namespace, key, defaultStorageValue, json).then(result => {
        const isDefault = result.value === defaultValue

        if (!isDefault) this.getInstance(key).$update(result)
      })
    })

    await Promise.all(promises)

    chrome.storage.onChanged.addListener(this.handleStorageChangesRef)

    this.initiated = true
    this.dispatchEvent('init', this)
  }

  reset() {
    storageValues.forEach(({ key, defaultValue }) => {
      const canReset = !storageKeysNonResetables.includes(key)

      if (canReset) this.set(key, defaultValue)
    })
  }

  export() {
    const exportables = storageValues.reduce((exportable, { key }) => {
      const canExport = !storageKeysNonExportables.includes(key)

      const instance = this.getInstance(key)
      const value = instance.$latest().value

      return canExport ? { ...exportable, [key]: value } : exportable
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

  get(storageKey) {
    return this.getInstance(storageKey).$value
  }

  set(storageKey, newValue) {
    if (storageKey in this.values) {
      const instance = this.getInstance(storageKey)
      const validValue = typeof newValue === 'function' ? newValue(instance.$value) : newValue

      instance.$update({ value: validValue, updatedAt: new Date().toISOString() })
      return setStorageValueRaw(instance.$namespace, storageKey, instance.$latest(), instance.$json)
    }
  }

  getInstance(storageKey) {
    return this.values[storageKey]
  }

  handleStorageChanges(changes) {
    let hasUpdated = false

    for (let [storageKey, { newValue: compressedValue }] of Object.entries(changes)) {
      if (!(storageKey in this.values)) return
      const instance = this.getInstance(storageKey)

      const decompressedValue = decompressFromUTF16(compressedValue)
      const value = instance.$json ? JSON.parse(decompressedValue) : decompressedValue

      const update = instance.$update(value)

      if (!update) return false
      this.dispatchEvent(storageKey, this)
      hasUpdated = true
    }

    return hasUpdated
  }
}
