import { storageDefs } from '@src/constants/storage.constants'
import { createStorageState } from '@src/helpers/storage.helpers'
import { compressToUTF16, decompressFromUTF16 } from 'lz-string'

export const getStorageValueRaw = async (namespace, key, defaultValue = null, isJSON) => {
  const storage = await chrome.storage[namespace].get(key)
  const value = storage[key]
  const hasValue = typeof value === 'string'

  if (hasValue) {
    const valueDecompressed = decompressFromUTF16(value)
    const valueSet = isJSON ? JSON.parse(valueDecompressed) : valueDecompressed

    return valueSet
  }

  return defaultValue
}

export const setStorageValueRaw = (namespace, key, value, isJSON) => {
  const valueJson = isJSON ? JSON.stringify(value) : value
  const valueSet = valueJson !== null ? compressToUTF16(valueJson) : valueJson

  return chrome.storage[namespace].set({ [key]: valueSet })
}

export const deleteStorageValueRaw = (namespace, key) => {
  return chrome.storage[namespace].remove([key])
}

export const getStorageValue = async (key, options = {}) => {
  const { useState = false } = options
  const { namespace, defaultValue, json } = storageDefs.find(value => value.key === key)

  const storage = await chrome.storage[namespace].get(key)
  const value = storage[key]
  const hasValue = typeof value === 'string' && value !== ''

  if (hasValue && json) {
    const valueDecompressed = decompressFromUTF16(value)
    const state = JSON.parse(valueDecompressed)

    return useState ? state : state.value
  }

  return hasValue ? decompressFromUTF16(value) : defaultValue
}

export const setStorageValue = async (key, newValue) => {
  const { namespace, json } = storageDefs.find(value => value.key === key)
  const valueAsRecord = createStorageState(newValue)

  const value = json ? JSON.stringify(valueAsRecord) : newValue
  const valueSet = value !== null ? compressToUTF16(value) : value

  await chrome.storage[namespace].set({ [key]: valueSet })

  return valueAsRecord
}
