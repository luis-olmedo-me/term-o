import { retryQueueItem } from '@src/apps/offscreen/queue.scheduler'

export default async (resolve, reject, data) => {
  const { queueId } = data

  if (typeof queueId !== 'string' || !queueId) {
    reject('A valid queue id is required.')
    return
  }

  try {
    resolve(await retryQueueItem(queueId))
  } catch (error) {
    reject(error instanceof Error ? error.message : String(error))
  }
}
