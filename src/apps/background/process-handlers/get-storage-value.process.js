import { getStorageValue } from '@src/browser-api/storage.api'
import { getStorageDefs } from '@src/helpers/storage.helpers'

export default async (resolve, reject, data) => {
  const key = data?.key
  const storageDefs = getStorageDefs(key)

  if (!storageDefs) {
    reject(`Unknown storage key "${key}".`)
    return
  }

  try {
    const storedValue = await getStorageValue(key)

    resolve(storedValue)
  } catch (error) {
    reject(error instanceof Error ? error.message : String(error))
  }
}
