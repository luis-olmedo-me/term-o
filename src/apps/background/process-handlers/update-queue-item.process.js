import { updateQueueItemInStorage } from '@background/helpers/queue.helpers'

export default async (resolve, reject, data) => {
  const { queueItemId, executionId, value } = data
  const hasExecutionId = Object.prototype.hasOwnProperty.call(data || {}, 'executionId')

  if (
    typeof queueItemId !== 'string' ||
    !queueItemId ||
    !value ||
    typeof value !== 'object' ||
    (hasExecutionId && (typeof executionId !== 'string' || !executionId))
  ) {
    reject('A valid queue item id and value are required.')
    return
  }

  try {
    const updatedQueue = await updateQueueItemInStorage(queueItemId, value, executionId)

    resolve(updatedQueue)
  } catch (error) {
    reject(error instanceof Error ? error.message : String(error))
  }
}
