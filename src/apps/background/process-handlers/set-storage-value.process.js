import { storageKeys, storageValues } from '@src/constants/storage.constants'

export default async (resolve, reject, data, { sender, storage }) => {
  const key = data?.key
  const hasValue = Object.prototype.hasOwnProperty.call(data || {}, 'value')
  const isRegisteredKey = storageValues.some(storageValue => storageValue.key === key)
  const isExtensionContext = sender.url?.startsWith(chrome.runtime.getURL(''))

  if (!isExtensionContext) {
    reject('Only extension pages can write storage values.')
    return
  }

  if (key === storageKeys.QUEUE) {
    reject('The command queue must be modified through queue-specific processes.')
    return
  }

  if (!isRegisteredKey || !hasValue) {
    reject('A registered storage key and value are required.')
    return
  }

  try {
    await storage.set(key, data.value)
    resolve(storage.getInstance(key).$latest().value)
  } catch (error) {
    reject(error instanceof Error ? error.message : String(error))
  }
}
