import { executeQueueCommand } from '../queue.scheduler'

export default async (resolve, reject, data, { sender }) => {
  const { commandId, executionId, line, tab, context, origin } = data
  const extensionOrigin = chrome.runtime.getURL('')

  if (
    !sender.url?.startsWith(extensionOrigin) ||
    typeof commandId !== 'string' ||
    !commandId ||
    (typeof executionId !== 'undefined' &&
      (typeof executionId !== 'string' || !executionId)) ||
    typeof line !== 'string' ||
    !data.tab ||
    typeof tab !== 'object' ||
    typeof context !== 'string' ||
    typeof origin !== 'string'
  ) {
    reject('Invalid offscreen command request.')
    return
  }

  const updatedCommand = await executeQueueCommand(data)

  resolve(updatedCommand)
}
