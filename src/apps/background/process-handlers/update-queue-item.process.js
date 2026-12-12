import { updateQueueItemInStorage } from '@src/helpers/queue.helpers'

export default async (resolve, reject, data) => {
  const { queueId, executionId, value } = data
  const hasExecutionId = Object.prototype.hasOwnProperty.call(data || {}, 'executionId')

  if (
    typeof queueId !== 'string' ||
    !queueId ||
    !value ||
    typeof value !== 'object' ||
    (hasExecutionId &&
      (typeof executionId !== 'string' || !executionId))
  ) {
    reject('A valid queue id and value are required.')
    return
  }

  try {
    const updatedQueue = await updateQueueItemInStorage(queueId, value, executionId)

    resolve(updatedQueue)
  } catch (error) {
    reject(error instanceof Error ? error.message : String(error))
  }
}
