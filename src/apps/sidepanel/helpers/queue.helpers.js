import { commandStatuses } from '@src/constants/command.constants'
import {
  queueStatuses,
  retryableQueueStatuses,
  visibleStatuses
} from '@src/constants/queue.constants'

export const getUIQueue = queue => {
  return queue.reduce((queueUI, item) => {
    const isItemVisible = visibleStatuses.includes(item.status)
    const isRetryable = retryableQueueStatuses.includes(item.status)
    const command =
      item.command ||
      (isRetryable
        ? {
            id: item.id,
            title: item.line,
            context: '',
            logs: [],
            status: commandStatuses.ERROR,
            origin: item.origin,
            event: item.event
          }
        : null)

    if (!isItemVisible || !command) return queueUI

    return queueUI.concat({
      ...command,
      status:
        item.status === queueStatuses.FAILED || item.status === queueStatuses.INTERRUPTED
          ? commandStatuses.ERROR
          : item.status === queueStatuses.CANCELLED
            ? commandStatuses.IDLE
            : command.status,
      queueItemId: item.id,
      queueStatus: item.status
    })
  }, [])
}

export const isQueueItemInProgress = queue => {
  const hasItemInProgress = queue.some(({ status }) => status === queueStatuses.IN_PROGRESS)

  return hasItemInProgress
}
