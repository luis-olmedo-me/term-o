import { configInputIds } from '@src/constants/config.constants'
import { storageKeys } from '@src/constants/storage.constants'
import { createContext } from '@src/helpers/contexts.helpers'

export const executeNextQueuedCommand = async ({ storage, commandParser, isTermOpen }) => {
  const queue = storage.get(storageKeys.QUEUE)
  const queueItem = queue.next()

  if (queue.isExecuting || !queueItem) return

  const originalTab = storage.get(storageKeys.TAB)
  const config = storage.get(storageKeys.CONFIG)

  const id = queueItem.id
  const tab = queueItem.tab || originalTab
  const origin = queueItem.origin
  const event = queueItem.event

  if (queueItem.tab) storage.set(storageKeys.TAB, queueItem.tab)

  const contextInputValue = config.getValueById(configInputIds.CONTEXT)
  const context = createContext(contextInputValue, tab)
  const commandList = commandParser.read(queueItem.line)

  if (event) commandList.preloadParams(event.params)
  commandList.share({ storage, isTermOpen, context, origin, event, commandList })
  queue.change(id, commandList.toJSON({ flat: true }))
  commandList.addEventListener('update', () => queue.change(id, commandList.toJSON({ flat: true })))

  await commandList.execute()

  if (queueItem.tabId) storage.set(storageKeys.TAB, originalTab)
  queue.complete(queueItem.id)
}
