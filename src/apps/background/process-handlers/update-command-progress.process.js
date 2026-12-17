import { updateQueueItemInStorage } from '@background/helpers/queue.helpers'

export default async (resolve, reject, data, { sender }) => {
  const { queueItemId, executionId, command } = data

  if (
    sender.url !== chrome.runtime.getURL('offscreen.html') ||
    typeof queueItemId !== 'string' ||
    !queueItemId ||
    typeof executionId !== 'string' ||
    !executionId ||
    !command ||
    typeof command.id !== 'string' ||
    typeof command.status !== 'string'
  ) {
    reject('Invalid command progress update.')
    return
  }

  await updateQueueItemInStorage(queueItemId, { command }, executionId)

  resolve(null)
}
