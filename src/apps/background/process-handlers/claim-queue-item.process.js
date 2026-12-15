import { claimQueueItemInStorage } from '@background/helpers/queue.helpers'

export default async (resolve, reject, data) => {
  const { queueItemId, executionId } = data

  if (
    typeof queueItemId !== 'string' ||
    !queueItemId ||
    typeof executionId !== 'string' ||
    !executionId
  ) {
    reject('A valid queue item id and execution id are required.')
    return
  }

  try {
    resolve(await claimQueueItemInStorage(queueItemId, executionId))
  } catch (error) {
    reject(error instanceof Error ? error.message : String(error))
  }
}
