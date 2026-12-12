import { getStorageValueRaw } from '@src/browser-api/storage.api'
import { storageValues } from '@src/constants/storage.constants'

export default async (resolve, reject, data) => {
  const key = data?.key
  const storageValue = storageValues.find(value => value.key === key)

  if (!storageValue) {
    reject(`Unknown storage key "${key}".`)
    return
  }

  try {
    const defaultValue = { value: storageValue.defaultValue, updatedAt: null }
    const storedValue = await getStorageValueRaw(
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
