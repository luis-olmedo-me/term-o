import { retryQueueItem } from '@src/apps/offscreen/queue.scheduler'

export default async (resolve, reject, data) => {
  const { queueItemId } = data

  if (typeof queueItemId !== 'string' || !queueItemId) {
    reject('A valid queue item id is required.')
    return
  }

  try {
    resolve(await retryQueueItem(queueItemId))
  } catch (error) {
    reject(error instanceof Error ? error.message : String(error))
  }
}
