import { clearQueueInStorage } from '@background/helpers/queue.helpers'

export default async (resolve, reject) => {
  try {
    const updatedQueue = await clearQueueInStorage()

    resolve(updatedQueue)
  } catch (error) {
    reject(error instanceof Error ? error.message : String(error))
  }
}
