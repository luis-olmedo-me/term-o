import { getStorageValue } from '@src/browser-api/storage.api'
import { storageValues } from '@src/constants/storage.constants'

export default async (resolve, reject, data, { sender }) => {
  const key = data?.key
  const storageValue = storageValues.find(value => value.key === key)
  const isExtensionContext = sender.url?.startsWith(chrome.runtime.getURL(''))

  if (!isExtensionContext) {
    reject('Only extension pages can read storage values.')
    return
  }

  if (!storageValue) {
    reject(`Unknown storage key "${key}".`)
    return
  }

  try {
    const defaultValue = { value: storageValue.defaultValue, updatedAt: null }
    const storedValue = await getStorageValue(
      storageValue.namespace,
      key,
      defaultValue,
      storageValue.json
    )

    resolve(storedValue.value)
  } catch (error) {
    reject(error instanceof Error ? error.message : String(error))
  }
}
