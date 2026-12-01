import commandParser from '@src/libs/command-parser'
import processManager from '@src/libs/process-manager'

import { commandStatuses } from '@src/constants/command.constants'
import { configInputIds } from '@src/constants/config.constants'
import { queueStatuses } from '@src/constants/queue.constants'
import { storageKeys } from '@src/constants/storage.constants'
import { convertAddonsToCommands } from '@src/helpers/addons.helpers'
import { getConfigValueByInputId } from '@src/helpers/config.helpers'
import { createContext } from '@src/helpers/contexts.helpers'
import { debounce } from '@src/helpers/utils.helpers'

let isDraining = false
let hasPendingSignal = false
let isTermOpen = false

export const executeQueueCommand = async data => {
  const { commandId, line, context, isTermOpen, origin, event } = data

  const [aliases, addons] = await Promise.all([
    processManager.getStorageValue({ key: storageKeys.ALIASES }),
    processManager.getStorageValue({ key: storageKeys.ADDONS })
  ])

  const externalBases = convertAddonsToCommands(addons)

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
    queueId: commandId,
    value: { command: commandList.toJSON({ flat: true }) }
  })

  let sendProgressTimeoutId = null

  const sendProgress = async updatedCommandList => {
    try {
      await processManager.updateCommandProgress({
        commandId,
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
    await commandList.execute()
  } finally {
    clearTimeout(sendProgressTimeoutId)
    commandList.removeEventListener('update', onUpdate)
  }

  return commandList.toJSON({ flat: true })
}

const executeQueueItem = async queueItem => {
  let originalTab
  const termOpen = isTermOpen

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
      commandId: queueItem.id,
      line: queueItem.line,
      origin: queueItem.origin,
      tab: tab || {},
      context,
      isTermOpen: termOpen,
      event: queueItem.event
    })

    await processManager.updateQueueItem({
      queueId: queueItem.id,
      value: {
        command: result,
        status: result.status === commandStatuses.ERROR ? queueStatuses.FAILED : queueStatuses.DONE
      }
    })
  } catch (error) {
    console.error(`Queue item "${queueItem.id}" was interrupted.`, error)

    try {
      await processManager.updateQueueItem({
        queueId: queueItem.id,
        value: { status: queueStatuses.INTERRUPTED }
      })
    } catch (updateError) {
      console.error(`Unable to mark queue item "${queueItem.id}" as interrupted.`, updateError)
    }
  } finally {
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
  while (hasPendingSignal) {
    hasPendingSignal = false
    let queueItem = await processManager.claimNextQueueItem()

    while (queueItem) {
      await executeQueueItem(queueItem)
      queueItem = await processManager.claimNextQueueItem()
    }
  }
}

export const notifyQueueChanged = nextIsTermOpen => {
  isTermOpen = Boolean(nextIsTermOpen)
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
