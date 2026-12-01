import { updateQueueItemInStorage } from '@src/helpers/queue.helpers'

export default async (resolve, reject, data, { sender }) => {
  const { commandId, command } = data

  if (
    sender.url !== chrome.runtime.getURL('offscreen.html') ||
    typeof commandId !== 'string' ||
    !commandId ||
    !command ||
    typeof command.id !== 'string' ||
    typeof command.status !== 'string'
  ) {
    reject('Invalid command progress update.')
    return
  }

  await updateQueueItemInStorage(commandId, { command })

  resolve(null)
}
