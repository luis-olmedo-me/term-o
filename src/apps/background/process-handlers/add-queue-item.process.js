import { getStorageValue1 } from '@src/browser-api/storage.api'
import { origins } from '@src/constants/command.constants'
import { storageKeys } from '@src/constants/storage.constants'
import { addQueueItemToStorage } from '@src/helpers/queue.helpers'

export default async (resolve, reject, data) => {
  const { line, origin, tab, event } = data

  if (typeof line !== 'string' || !line) {
    reject('A valid queue line is required.')
    return
  }

  if (!Object.values(origins).includes(origin)) {
    reject('A valid queue origin is required.')
    return
  }

  try {
    await addQueueItemToStorage({ line, origin, tab, event })

    const updatedQueue = await getStorageValue1(storageKeys.QUEUE)

    resolve(updatedQueue)
  } catch (error) {
    reject(error instanceof Error ? error.message : String(error))
  }
}
