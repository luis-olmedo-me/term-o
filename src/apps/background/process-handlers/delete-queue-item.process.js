import { deleteQueueItemFromStorage } from '@background/helpers/queue.helpers'

export default async (resolve, reject, data) => {
  const { queueItemId } = data

  if (typeof queueItemId !== 'string' || !queueItemId) {
    reject('A valid queue item id is required.')
    return
  }

  try {
    const updatedQueue = await deleteQueueItemFromStorage(queueItemId)

    resolve(updatedQueue)
  } catch (error) {
    reject(error instanceof Error ? error.message : String(error))
  }
}
