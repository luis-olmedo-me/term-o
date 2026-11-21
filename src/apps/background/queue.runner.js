import { configInputIds } from '@src/constants/config.constants'
import { commandNames, origins } from '@src/constants/command.constants'
import { storageKeys } from '@src/constants/storage.constants'
import { createContext } from '@src/helpers/contexts.helpers'

const canRunURLHostReadInOffscreen = ({ commandList, queueItem, tab }) => {
  if (
    !tab?.id ||
    queueItem.origin !== origins.MANUAL ||
    queueItem.event ||
    commandList._nodes.length !== 1
  ) {
    return false
  }

  const [command] = commandList._nodes
  const props = command.options.getValues()
  const hasOnlyReadOptions = Object.entries(props).every(
    ([name, value]) =>
      ['get', 'host'].includes(name) ||
      value === false ||
      value === null ||
      value === '' ||
      (Array.isArray(value) && value.length === 0)
  )

  return (
    command.name === commandNames.URL &&
    !command.failed &&
    props.get === true &&
    props.host === true &&
    hasOnlyReadOptions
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

  if (
    runCommandInOffscreen &&
    canRunURLHostReadInOffscreen({ commandList, queueItem, tab })
  ) {
    let result

    try {
      result = await runCommandInOffscreen({
        commandId: id,
        line: 'url --get --host',
        origin,
        tab,
        context,
        isTermOpen
      })
    } catch {
      // This route only handles a read-only command, so retrying it locally is safe.
    }

    if (result) {
      queue.change(id, { ...result, id: commandList.toJSON({ flat: true }).id })

      if (queueItem.tabId) storage.set(storageKeys.TAB, originalTab)
      queue.complete(id)
      return
    }
  }

  commandList.addEventListener('update', () => queue.change(id, commandList.toJSON({ flat: true })))

  await commandList.execute()

  if (queueItem.tabId) storage.set(storageKeys.TAB, originalTab)
  queue.complete(queueItem.id)
}
