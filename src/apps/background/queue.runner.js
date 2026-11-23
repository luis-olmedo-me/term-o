import { commandNames } from '@src/constants/command.constants'
import { configInputIds } from '@src/constants/config.constants'
import { storageKeys } from '@src/constants/storage.constants'
import { createContext } from '@src/helpers/contexts.helpers'

const commandsForOffscreen = [
  commandNames.ADDONS,
  commandNames.ALIAS,
  commandNames.CLEAR,
  commandNames.DOM,
  commandNames.HISTORY,
  commandNames.INPUT,
  commandNames.REQUEST,
  commandNames.THEME,
  commandNames.URL
]
const canRunCommandInOffscreen = commandList => {
  const commandNamesInList = commandList._nodes.map(command => command.name)

  return (
    commandNamesInList.length > 0 &&
    commandNamesInList.every(name => commandsForOffscreen.includes(name))
  )
}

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

  if (queueItem.tab) storage.set(storageKeys.TAB, queueItem.tab)

  const contextInputValue = config.getValueById(configInputIds.CONTEXT)
  const context = createContext(contextInputValue, tab)
  const commandList = commandParser.read(queueItem.line)

  if (event) commandList.preloadParams(event.params)
  commandList.share({ storage, isTermOpen, context, origin, event, commandList })
  queue.change(id, commandList.toJSON({ flat: true }))

  if (runCommandInOffscreen && canRunCommandInOffscreen(commandList)) {
    console.log('Executing offscreen command:', queueItem.line)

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

      queue.change(id, result)
    } catch (error) {
      const command = commandList._nodes.find(node => !node.finished)
      const message =
        error instanceof Error ? error.message : String(error || 'Unknown offscreen error.')

      if (command) command.throw(message)
      queue.change(id, commandList.toJSON({ flat: true }))
    }

    if (queueItem.tabId) storage.set(storageKeys.TAB, originalTab)
    queue.complete(id)
    return
  }

  commandList.addEventListener('update', () => queue.change(id, commandList.toJSON({ flat: true })))

  await commandList.execute()

  if (queueItem.tabId) storage.set(storageKeys.TAB, originalTab)
  queue.complete(queueItem.id)
}
