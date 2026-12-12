import { updateQueueItemInStorage } from '@src/helpers/queue.helpers'

export default async (resolve, reject, data, { sender }) => {
  const { commandId, executionId, command } = data
  const hasExecutionId = Object.prototype.hasOwnProperty.call(data || {}, 'executionId')

  if (
    sender.url !== chrome.runtime.getURL('offscreen.html') ||
    typeof commandId !== 'string' ||
    !commandId ||
    (hasExecutionId &&
      (typeof executionId !== 'string' || !executionId)) ||
    !command ||
    typeof command.id !== 'string' ||
    typeof command.status !== 'string'
  ) {
    reject('Invalid command progress update.')
    return
  }

  await updateQueueItemInStorage(commandId, { command }, executionId)

  resolve(null)
}
