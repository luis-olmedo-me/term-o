import { getStorageValue } from '@src/browser-api/storage.api'
import { storageKeys } from '@src/constants/storage.constants'

export default async (resolve, reject) => {
  try {
    const queue = await getStorageValue(storageKeys.QUEUE)

    resolve(queue)
  } catch (error) {
    reject(error instanceof Error ? error.message : String(error))
  }
}
