import { deleteQueueItemFromStorage } from '@src/helpers/queue.helpers'

export default async (resolve, reject, data) => {
  const { queueId } = data

  if (typeof queueId !== 'string' || !queueId) {
    reject('A valid queue id is required.')
    return
  }

  try {
    const updatedQueue = await deleteQueueItemFromStorage(queueId)

    resolve(updatedQueue)
  } catch (error) {
    reject(error instanceof Error ? error.message : String(error))
  }
}
