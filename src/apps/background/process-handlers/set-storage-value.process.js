import { setStorageValue1 } from '@src/browser-api/storage.api'
import { storageKeys, storageValues } from '@src/constants/storage.constants'

export default async (resolve, reject, data) => {
  const key = data?.key
  const hasValue = Object.prototype.hasOwnProperty.call(data || {}, 'value')
  const isRegisteredKey = storageValues.some(storageValue => storageValue.key === key)

  if (key === storageKeys.QUEUE) {
    reject('The command queue must be modified through queue-specific processes.')
    return
  }

  if (!isRegisteredKey || !hasValue) {
    reject('A registered storage key and value are required.')
    return
  }

  try {
    await setStorageValue1(key, data.value)
    resolve(data.value)
  } catch (error) {
    reject(error instanceof Error ? error.message : String(error))
  }
}
