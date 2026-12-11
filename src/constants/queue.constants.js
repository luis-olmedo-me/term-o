export const queueStatuses = {
  PENDING: 'pending',
  IN_PROGRESS: 'in-progress',
  DONE: 'done',
  FAILED: 'failed',
  CANCELLED: 'cancelled',
  INTERRUPTED: 'interrupted'
}

export const activeQueueStatuses = [queueStatuses.PENDING, queueStatuses.IN_PROGRESS]

export const terminalQueueStatuses = [
  queueStatuses.DONE,
  queueStatuses.FAILED,
  queueStatuses.CANCELLED,
  queueStatuses.INTERRUPTED
]

export const retryableQueueStatuses = [
  queueStatuses.FAILED,
  queueStatuses.CANCELLED,
  queueStatuses.INTERRUPTED
]

export const visibleStatuses = [
  queueStatuses.PENDING,
  queueStatuses.IN_PROGRESS,
  queueStatuses.DONE,
  queueStatuses.FAILED,
  queueStatuses.CANCELLED,
  queueStatuses.INTERRUPTED
]
