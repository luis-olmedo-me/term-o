import { getStorageValue1, setStorageValue1 } from '@src/browser-api/storage.api'
import { origins } from '@src/constants/command.constants'
import { configInputIds } from '@src/constants/config.constants'
import { queueStatuses, terminalQueueStatuses } from '@src/constants/queue.constants'
import { storageKeys } from '@src/constants/storage.constants'
import { createUUIDv4 } from '@src/helpers/utils.helpers'
import { getConfigValueByInputId } from './config.helpers'

export const updateQueueValueIn = (queue, queueId, command) => {
  return queue.map(value => (value.id === queueId ? { ...value, command } : value))
}

export const limitQueueByConfig = (queue, maxCount) => {
  let count = 0
  let discardedCount = 0
  let alreadyExceed = false
  let newQueue = []

  for (let index = -1; index >= -1 * queue.length; index--) {
    const queueItem = queue.at(index)
    const command = queueItem.command

    if (!command) {
      newQueue.unshift(queueItem)
      continue
    }

    const logs = command.logs
    const isAuto = command.origin === origins.AUTO

    if (isAuto) {
      newQueue.unshift({ ...queueItem, command: { ...command, logs } })
      continue
    }

    count += logs.length

    if (count > maxCount) {
      const cutLogs = logs.slice((maxCount - count) * -1)
      const overflowCount = logs.length - cutLogs.length

      if (overflowCount && !alreadyExceed) {
        discardedCount += overflowCount
      }

      if (alreadyExceed) {
        discardedCount += logs.length
        continue
      }

      newQueue.unshift({ ...queueItem, command: { ...command, logs: cutLogs } })
      alreadyExceed = true
      continue
    }

    newQueue.unshift({ ...queueItem, command })
  }

  return [newQueue, discardedCount]
}

export const addQueueItemToStorage = async ({ line, origin, tab, event = null }) => {
  const queue = await getStorageValue1(storageKeys.QUEUE)
  const item = {
    id: createUUIDv4(),
    line,
    origin,
    tab,
    event,
    status: queueStatuses.PENDING,
    command: null
  }

  await setStorageValue1(storageKeys.QUEUE, queue.concat(item))
  return item
}

export const claimNextQueueItemInStorage = async () => {
  const queue = await getStorageValue1(storageKeys.QUEUE)
  const isExecuting = queue.some(item => item.status === queueStatuses.IN_PROGRESS)

  if (isExecuting) return null

  const nextItem = queue.find(item => item.status === queueStatuses.PENDING)
  if (!nextItem) return null

  const updatedQueue = queue.map(item =>
    item.id === nextItem.id ? { ...item, status: queueStatuses.IN_PROGRESS } : item
  )

  await setStorageValue1(storageKeys.QUEUE, updatedQueue)
  return updatedQueue.find(item => item.id === nextItem.id)
}

export const updateQueueItemInStorage = async (queueId, value) => {
  const [queue, config] = await Promise.all([
    getStorageValue1(storageKeys.QUEUE),
    getStorageValue1(storageKeys.CONFIG)
  ])
  const maxLinesPerCommand = getConfigValueByInputId(config, configInputIds.MAX_LINES_PER_COMMAND)
  const updatedQueue = queue.map(item => (item.id === queueId ? { ...item, ...value } : item))
  const [limitedQueue] = limitQueueByConfig(updatedQueue, maxLinesPerCommand)

  await setStorageValue1(storageKeys.QUEUE, limitedQueue)

  return limitedQueue.find(item => item.id === queueId) || null
}

export const deleteQueueItemFromStorage = async queueId => {
  const queue = await getStorageValue1(storageKeys.QUEUE)

  await setStorageValue1(
    storageKeys.QUEUE,
    queue.filter(item => item.id !== queueId)
  )

  return true
}

export const clearQueueInStorage = async () => {
  const queue = await getStorageValue1(storageKeys.QUEUE)
  const remainingQueue = queue.filter(item => !terminalQueueStatuses.includes(item.status))

  await setStorageValue1(storageKeys.QUEUE, remainingQueue)
  return remainingQueue
}
