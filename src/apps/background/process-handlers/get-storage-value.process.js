import { storageValues } from '@src/constants/storage.constants'

export default (resolve, reject, data, { sender, storage }) => {
  const key = data?.key
  const isRegisteredKey = storageValues.some(storageValue => storageValue.key === key)
  const isExtensionContext = sender.url?.startsWith(chrome.runtime.getURL(''))

  if (!isExtensionContext) {
    reject('Only extension pages can read storage values.')
    return
  }

  if (!isRegisteredKey) {
    reject(`Unknown storage key "${key}".`)
    return
  }

  resolve(storage.getInstance(key).$latest().value)
}
