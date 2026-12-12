import commandParser from '@src/libs/command-parser'
import processManager from '@src/libs/process-manager'

import { commandStatuses } from '@src/constants/command.constants'
import { configInputIds } from '@src/constants/config.constants'
import { queueStatuses, retryableQueueStatuses } from '@src/constants/queue.constants'
import { storageKeys } from '@src/constants/storage.constants'
import { convertAddonsToCommands } from '@src/helpers/addons.helpers'
import { getConfigValueByInputId } from '@src/helpers/config.helpers'
import { createContext } from '@src/helpers/contexts.helpers'
import { createUUIDv4, debounce } from '@src/helpers/utils.helpers'
import { executeNestedCommand } from './helpers/command-execution.helpers'
import { executeCode } from './helpers/execute-code.helpers'

let isDraining = false
let hasPendingSignal = false
let isTermOpen = false
let hasRecoveredQueue = false
let activeQueueItemId = null
let activeQueueAbortController = null

class QueueCommandExecutionError extends Error {
  constructor(error) {
    super(error instanceof Error ? error.message : String(error), { cause: error })
    this.name = 'QueueCommandExecutionError'
  }
}

export const executeQueueCommand = async data => {
  const {
    queueItemId,
    executionId,
    line,
    context,
    isTermOpen,
    origin,
    event,
    signal
  } = data

  const [aliases, addons] = await Promise.all([
    processManager.getStorageValue({ key: storageKeys.ALIASES }),
    processManager.getStorageValue({ key: storageKeys.ADDONS })
  ])

  const executeAddonCode = data =>
    executeCode(data, nestedData =>
      executeNestedCommand({
        ...nestedData,
        isTermOpen
      })
    )
  const externalBases = convertAddonsToCommands(addons, executeAddonCode)

  commandParser.setAliases(aliases)
  commandParser.setExternalBases(externalBases)

  const commandList = commandParser.read(line)

  commandList.share({
    isTermOpen,
    context,
    origin,
    event,
    commandList
  })

  if (event) commandList.preloadParams(event.params)

  await processManager.updateQueueItem({
    queueItemId,
    executionId,
    value: { command: commandList.toJSON({ flat: true }) }
  })

  let sendProgressTimeoutId = null

  const sendProgress = async updatedCommandList => {
    try {
      await processManager.updateCommandProgress({
        queueItemId,
        executionId,
        command: updatedCommandList.toJSON({ flat: true })
      })
    } catch (error) {
      console.error('Unable to report command progress.', error)
    }
  }
  const debouncedSendProgress = debounce(sendProgress, 50)

  const onUpdate = updatedCommandList => {
    if (sendProgressTimeoutId) clearTimeout(sendProgressTimeoutId)
    sendProgressTimeoutId = debouncedSendProgress(updatedCommandList)
  }

  commandList.addEventListener('update', onUpdate)

  try {
    await commandList.execute({ signal })
  } catch (error) {
    throw new QueueCommandExecutionError(error)
  } finally {
    clearTimeout(sendProgressTimeoutId)
    commandList.removeEventListener('update', onUpdate)
  }

  return commandList.toJSON({ flat: true })
}

const recoverInterruptedQueueItems = async () => {
  if (hasRecoveredQueue) return

  const queue = await processManager.getQueue()
  const inProgressItems = queue.filter(item => item.status === queueStatuses.IN_PROGRESS)

  for (const item of inProgressItems) {
    await processManager.updateQueueItem({
      queueItemId: item.id,
      executionId: item.executionId,
      value: { status: queueStatuses.INTERRUPTED }
    })
  }

  hasRecoveredQueue = true
}

const claimNextQueueItem = async () => {
  const queue = await processManager.getQueue()

  if (queue.some(item => item.status === queueStatuses.IN_PROGRESS)) return null

  const nextItem = queue.find(item => item.status === queueStatuses.PENDING)
  if (!nextItem) return null

  const executionId = createUUIDv4()
  const claimedItem = await processManager.claimQueueItem({
    queueItemId: nextItem.id,
    executionId
  })

  return claimedItem
}

const executeQueueItem = async queueItem => {
  let originalTab
  const termOpen = isTermOpen
  const abortController = new AbortController()
  activeQueueItemId = queueItem.id
  activeQueueAbortController = abortController

  try {
    originalTab = await processManager.getStorageValue({ key: storageKeys.TAB })
    const config = await processManager.getStorageValue({ key: storageKeys.CONFIG })
    const tab = queueItem.tab || originalTab
    const contextInput = getConfigValueByInputId(config, configInputIds.CONTEXT)
    const context = createContext(contextInput, tab)

    if (queueItem.tab) {
      await processManager.setStorageValue({ key: storageKeys.TAB, value: queueItem.tab })
    }

    const result = await executeQueueCommand({
      queueItemId: queueItem.id,
      line: queueItem.line,
      origin: queueItem.origin,
      tab: tab || {},
      context,
      isTermOpen: termOpen,
      event: queueItem.event,
      executionId: queueItem.executionId,
      signal: abortController.signal
    })

    await processManager.updateQueueItem({
      queueItemId: queueItem.id,
      executionId: queueItem.executionId,
      value: {
        command: result,
        status: abortController.signal.aborted
          ? queueStatuses.CANCELLED
          : result.status === commandStatuses.ERROR
            ? queueStatuses.FAILED
            : queueStatuses.DONE
      }
    })
  } catch (error) {
    const status = abortController.signal.aborted
      ? queueStatuses.CANCELLED
      : error instanceof QueueCommandExecutionError
        ? queueStatuses.FAILED
        : queueStatuses.INTERRUPTED

    console.error(`Queue item "${queueItem.id}" finished with status "${status}".`, error)

    try {
      await processManager.updateQueueItem({
        queueItemId: queueItem.id,
        executionId: queueItem.executionId,
        value: { status }
      })
    } catch (updateError) {
      console.error(`Unable to mark queue item "${queueItem.id}" as "${status}".`, updateError)
    }
  } finally {
    if (activeQueueItemId === queueItem.id) {
      activeQueueItemId = null
      activeQueueAbortController = null
    }

    if (queueItem.tab && typeof originalTab !== 'undefined') {
      try {
        await processManager.setStorageValue({ key: storageKeys.TAB, value: originalTab })
      } catch (error) {
        console.error('Unable to restore the previously selected tab.', error)
      }
    }
  }
}

const drainQueue = async () => {
  await recoverInterruptedQueueItems()

  while (hasPendingSignal) {
    hasPendingSignal = false
    let queueItem = await claimNextQueueItem()

    while (queueItem) {
      await executeQueueItem(queueItem)
      queueItem = await claimNextQueueItem()
    }
  }
}

export const cancelCurrentQueueItem = () => {
  if (!activeQueueItemId || !activeQueueAbortController) return false

  activeQueueAbortController.abort()
  return true
}

export const getIsTermOpen = () => isTermOpen

export const updateTermOpenState = nextIsTermOpen => {
  isTermOpen = Boolean(nextIsTermOpen)
}

export const retryQueueItem = async queueItemId => {
  const queue = await processManager.getQueue()
  const queueItem = queue.find(item => item.id === queueItemId)

  if (!queueItem || !retryableQueueStatuses.includes(queueItem.status)) return false

  const updatedItem = await processManager.updateQueueItem({
    queueItemId,
    value: {
      status: queueStatuses.PENDING,
      executionId: null,
      command: null
    }
  })

  if (!updatedItem) return false

  notifyQueueChanged(isTermOpen)
  return true
}

export const notifyQueueChanged = nextIsTermOpen => {
  if (typeof nextIsTermOpen === 'boolean') isTermOpen = nextIsTermOpen
  hasPendingSignal = true

  if (isDraining) return

  isDraining = true
  drainQueue()
    .catch(error => {
      console.error('Unable to process the command queue.', error)
    })
    .finally(() => {
      isDraining = false

      if (hasPendingSignal) notifyQueueChanged(isTermOpen)
    })
}
