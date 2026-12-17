import { storageDefs } from '@src/constants/storage.constants'
import { compressToUTF16, decompressFromUTF16 } from 'lz-string'

export const getStorageValueRaw = async (namespace, key, defaultValue = null) => {
  const storage = await chrome.storage[namespace].get(key)
  const value = storage[key]
  const hasValue = typeof value === 'string'

  if (hasValue) {
    const valueDecompressed = decompressFromUTF16(value)
    const valueSet = JSON.parse(valueDecompressed)

    return valueSet.value
  }

  return defaultValue
}

export const getStorageValue = async (key, options = {}) => {
  const { useState = false } = options
  const { namespace, defaultValue } = storageDefs.find(value => value.key === key)

  const storage = await chrome.storage[namespace].get(key)
  const value = storage[key]
  const hasValue = typeof value === 'string' && value !== ''

  if (hasValue) {
    const valueDecompressed = decompressFromUTF16(value)
    const state = JSON.parse(valueDecompressed)

    return useState ? { ...state, raw: valueDecompressed } : state.value
  }

  return useState ? { value: defaultValue, updatedAt: null, raw: null } : defaultValue
}

export const setStorageValue = async (key, newValue) => {
  const state = { value: newValue, updatedAt: Date.now() }
  const { namespace } = storageDefs.find(value => value.key === key)

  const stringedState = JSON.stringify(state)
  const compressedState = compressToUTF16(stringedState)

  await chrome.storage[namespace].set({ [key]: compressedState })

  return { ...state, raw: stringedState }
}
