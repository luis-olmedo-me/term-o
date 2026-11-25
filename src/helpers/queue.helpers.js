import { getStorageValue1, setStorageValue1 } from '@src/browser-api/storage.api'
import { origins } from '@src/constants/command.constants'
import { configInputIds } from '@src/constants/config.constants'
import { storageKeys } from '@src/constants/storage.constants'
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

const updateQueueItem = async (queue, queueId, newQueueItem) => {
  const config = await getStorageValue1(storageKeys.CONFIG)
  const maxLinesPerCommand = getConfigValueByInputId(config, configInputIds.MAX_LINES_PER_COMMAND)

  const newQueue = queue.map(value =>
    value.id === queueId ? { ...value, ...newQueueItem } : value
  )

  return limitQueueByConfig(newQueue, maxLinesPerCommand)
}

export const updateInQueue = async (id, value) => {
  const queue = await getStorageValue1(storageKeys.QUEUE)
  const [updatedQueue] = await updateQueueItem(queue, id, value)

  setStorageValue1(storageKeys.QUEUE, updatedQueue)
}
