import { updateQueueItemInStorage } from '@src/helpers/queue.helpers'

export default async (resolve, reject, data) => {
  const { queueId, value } = data

  if (typeof queueId !== 'string' || !queueId || !value || typeof value !== 'object') {
    reject('A valid queue id and value are required.')
    return
  }

  try {
    const updatedQueue = await updateQueueItemInStorage(queueId, value)

    resolve(updatedQueue)
  } catch (error) {
    reject(error instanceof Error ? error.message : String(error))
  }
}
