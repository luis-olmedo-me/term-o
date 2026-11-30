import { setStorageValue1 } from '@src/browser-api/storage.api'
import { commandStatuses } from '@src/constants/command.constants'
import { configInputIds } from '@src/constants/config.constants'
import { queueStatuses } from '@src/constants/queue.constants'
import { storageKeys } from '@src/constants/storage.constants'
import { createContext } from '@src/helpers/contexts.helpers'
import { updateInQueue } from '@src/helpers/queue.helpers'

export const executeNextQueuedCommand = async ({
  storage,
  commandParser,
  isTermOpen,
  runCommandInOffscreen
}) => {
  const queue = storage.get(storageKeys.QUEUE)
  const queueItem = queue.next()

  if (queue.isExecuting || !queueItem) return

  const originalTab = storage.get(storageKeys.TAB)
  const config = storage.get(storageKeys.CONFIG)

  const id = queueItem.id
  const tab = queueItem.tab || originalTab
  const origin = queueItem.origin
  const event = queueItem.event

  if (queueItem.tab) setStorageValue1(storageKeys.TAB, queueItem.tab)

  const contextInputValue = config.getValueById(configInputIds.CONTEXT)
  const context = createContext(contextInputValue, tab)
  const commandList = commandParser.read(queueItem.line)

  if (event) commandList.preloadParams(event.params)
  commandList.share({ storage, isTermOpen, context, origin, event, commandList })
  await updateInQueue(id, { command: commandList.toJSON({ flat: true }) })

  try {
    const result = await runCommandInOffscreen({
      commandId: id,
      line: commandParser._solveAliases(queueItem.line),
      origin,
      tab: tab || {},
      context,
      isTermOpen,
      event
    })

    await updateInQueue(id, {
      command: result,
      status:
        result.status === commandStatuses.ERROR
          ? queueStatuses.FAILED
          : queueStatuses.DONE
    })
  } catch (error) {
    const command = commandList._nodes.find(node => !node.finished)
    const message = error instanceof Error ? error.message : String(error || 'Unknown offscreen error.')

    if (command) command.throw(message)

    await updateInQueue(id, {
      command: commandList.toJSON({ flat: true }),
      status: queueStatuses.INTERRUPTED
    })
  }

  if (queueItem.tabId) setStorageValue1(storageKeys.TAB, originalTab)
}
