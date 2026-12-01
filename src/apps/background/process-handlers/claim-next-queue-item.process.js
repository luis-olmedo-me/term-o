import { claimNextQueueItemInStorage } from '@src/helpers/queue.helpers'

export default async (resolve, reject) => {
  try {
    const nextQueueItem = await claimNextQueueItemInStorage()

    resolve(nextQueueItem)
  } catch (error) {
    reject(error instanceof Error ? error.message : String(error))
  }
}
