import { addQueueItemToStorage } from '@background/helpers/queue.helpers'
import { origins } from '@src/constants/command.constants'
import { quotify } from '@src/helpers/string.helpers'

export default async (resolve, reject, data, { sender }) => {
  const tab = sender.tab
  const tabId = sender.tab.id

  const { event, params } = data

  const eventData = {
    ...event,
    params: [quotify(event.id), quotify(event.type), quotify(`T${tabId}`), ...params]
  }

  try {
    await addQueueItemToStorage({
      line: event.line,
      origin: origins.AUTO,
      tab,
      event: eventData
    })
    resolve(null)
  } catch (error) {
    reject(error instanceof Error ? error.message : String(error))
  }
}
