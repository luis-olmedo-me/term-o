import { claimQueueItemInStorage } from '@src/helpers/queue.helpers'

export default async (resolve, reject, data) => {
  const { queueId, executionId } = data

  if (
    typeof queueId !== 'string' ||
    !queueId ||
    typeof executionId !== 'string' ||
    !executionId
  ) {
    reject('A valid queue id and execution id are required.')
    return
  }

  try {
    resolve(await claimQueueItemInStorage(queueId, executionId))
  } catch (error) {
    reject(error instanceof Error ? error.message : String(error))
  }
}
