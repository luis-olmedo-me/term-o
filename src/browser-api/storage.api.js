import { storageValues } from '@src/constants/storage.constants'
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

export const getStorageValue = async key => {
  const { namespace, defaultValue, json } = storageValues.find(value => value.key === key)

  const storage = await chrome.storage[namespace].get(key)
  const value = storage[key]
  const hasValue = typeof value === 'string'

  if (hasValue && json) {
    const valueDecompressed = decompressFromUTF16(value)
    const valueParsed = JSON.parse(valueDecompressed)

    return valueParsed.value
  }

  return hasValue ? decompressFromUTF16(value) : defaultValue
}

export const setStorageValue = (key, value) => {
  const { namespace, json } = storageValues.find(value => value.key === key)

  const valueJson = json ? JSON.stringify({ value, updatedAt: Date.now() }) : value
  const valueSet = valueJson !== null ? compressToUTF16(valueJson) : valueJson

  return chrome.storage[namespace].set({ [key]: valueSet })
}
