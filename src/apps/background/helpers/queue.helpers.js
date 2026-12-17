import { getStorageValue, setStorageValue } from '@src/browser-api/storage.api'
import { bannerTypes } from '@src/constants/banners.constants'
import { origins } from '@src/constants/command.constants'
import { configInputIds } from '@src/constants/config.constants'
import { queueStatuses, terminalQueueStatuses } from '@src/constants/queue.constants'
import { storageKeys } from '@src/constants/storage.constants'
import { addBanner } from '@src/helpers/banners.helpers'
import { getConfigValueByInputId } from '@src/helpers/config.helpers'
import { createUUIDv4 } from '@src/helpers/utils.helpers'

let queueMutationTail = Promise.resolve()

const runQueueMutation = mutation => {
  const result = queueMutationTail.then(mutation, mutation)

  queueMutationTail = result.then(
    () => undefined,
    () => undefined
  )

  return result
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
  return runQueueMutation(async () => {
    const queue = await getStorageValue(storageKeys.QUEUE)
    const item = {
      id: createUUIDv4(),
      line,
      origin,
      tab,
      event,
      status: queueStatuses.PENDING,
      executionId: null,
      command: null
    }

    await setStorageValue(storageKeys.QUEUE, queue.concat(item))
    return item
  })
}

export const claimQueueItemInStorage = async (queueItemId, executionId) => {
  return runQueueMutation(async () => {
    const queue = await getStorageValue(storageKeys.QUEUE)
    const isExecuting = queue.some(item => item.status === queueStatuses.IN_PROGRESS)

    if (isExecuting) return null

    const nextItem = queue.find(
      item => item.id === queueItemId && item.status === queueStatuses.PENDING
    )
    if (!nextItem) return null

    const claimedItem = {
      ...nextItem,
      status: queueStatuses.IN_PROGRESS,
      executionId
    }
    const updatedQueue = queue.map(item => (item.id === queueItemId ? claimedItem : item))

    await setStorageValue(storageKeys.QUEUE, updatedQueue)
    return claimedItem
  })
}

export const updateQueueItemInStorage = async (queueItemId, value, executionId) => {
  return runQueueMutation(async () => {
    const [queue, config] = await Promise.all([
      getStorageValue(storageKeys.QUEUE),
      getStorageValue(storageKeys.CONFIG)
    ])
    const maxLinesPerCommand = getConfigValueByInputId(config, configInputIds.MAX_LINES_PER_COMMAND)
    const currentItem = queue.find(item => item.id === queueItemId)

    if (
      executionId &&
      (!currentItem ||
        currentItem.executionId !== executionId ||
        currentItem.status !== queueStatuses.IN_PROGRESS)
    ) {
      return currentItem || null
    }

    const updatedQueue = queue.map(item => (item.id === queueItemId ? { ...item, ...value } : item))
    const [limitedQueue, discardedCount] = limitQueueByConfig(updatedQueue, maxLinesPerCommand)

    if (discardedCount > 0) {
      addBanner({
        id: 'discarded-command-lines',
        message: `${discardedCount} command lines were discarded.`,
        type: bannerTypes.WARNING
      })
    }

    await setStorageValue(storageKeys.QUEUE, limitedQueue)

    return limitedQueue.find(item => item.id === queueItemId) || null
  })
}

export const deleteQueueItemFromStorage = async queueItemId => {
  return runQueueMutation(async () => {
    const queue = await getStorageValue(storageKeys.QUEUE)

    await setStorageValue(
      storageKeys.QUEUE,
      queue.filter(item => item.id !== queueItemId)
    )

    return true
  })
}

export const clearQueueInStorage = async () => {
  return runQueueMutation(async () => {
    const queue = await getStorageValue(storageKeys.QUEUE)
    const remainingQueue = queue.filter(item => !terminalQueueStatuses.includes(item.status))

    await setStorageValue(storageKeys.QUEUE, remainingQueue)
    return remainingQueue
  })
}
