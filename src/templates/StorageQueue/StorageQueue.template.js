import StorageSimple from '@src/templates/StorageSimple'

import { commandStatuses } from '@src/constants/command.constants'
import {
  queueStatuses,
  retryableQueueStatuses,
  visibleStatuses
} from '@src/constants/queue.constants'

export class StorageQueue extends StorageSimple {
  get $value() {
    return {
      managed: this.$latest().value,
      value: this.getUIValues(),
      isExecuting: this.getIsExecuting()
    }
  }

  getUIValues() {
    return this.$latest().value.reduce((commands, item) => {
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

      if (!isItemVisible || !command) return commands

      return commands.concat({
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

  getIsExecuting() {
    const queue = this.$latest().value
    const hasItemInProgress = queue.some(({ status }) => status === queueStatuses.IN_PROGRESS)

    return hasItemInProgress
  }
}
