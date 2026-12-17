import processManager from '@src/libs/process-manager'

import { storageKeys } from '@src/constants/storage.constants'
import { createHelpView } from '@src/helpers/command.helpers'
import { formatRegisteredEvent } from '@src/helpers/format.helpers'
import { createShortID } from '@src/helpers/utils.helpers'

export const eventsHandler = async command => {
  const P = name => command.props[name]

  if (P`list`) {
    const events = await processManager.getStorageValue({ key: storageKeys.EVENTS })
    const logs = events.map(formatRegisteredEvent)

    command.log(...logs)
  }

  if (P`register`) {
    const debounce = P`debounce`
    const newEvents = P`event`.map(([type, url, line]) => ({
      id: createShortID(),
      url,
      line,
      type,
      debounce
    }))

    const currentEvents = await processManager.getStorageValue({ key: storageKeys.EVENTS })
    const events = currentEvents.concat(newEvents)
    const logs = newEvents.map(formatRegisteredEvent)

    await processManager.setStorageValue({ key: storageKeys.EVENTS, value: events })
    command.log(...logs)
  }

  if (P`delete`) {
    const id = P`event-id`

    const events = await processManager.getStorageValue({ key: storageKeys.EVENTS })
    const existingEvent = events.find(event => event.id === id)

    if (!existingEvent) throw `The event "${id}" does not exist.`

    const newEvents = events.filter(alias => alias.id !== id)
    const log = formatRegisteredEvent(existingEvent)

    await processManager.setStorageValue({ key: storageKeys.EVENTS, value: newEvents })
    command.log(log)
  }

  if (P`help`) createHelpView(command)
}
