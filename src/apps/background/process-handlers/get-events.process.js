import { getStorageValue1 } from '@src/browser-api/storage.api'
import { storageKeys } from '@src/constants/storage.constants'

export default async (resolve, _reject, _data, { sender }) => {
  const events = await getStorageValue1(storageKeys.EVENTS)
  const tab = sender.tab
  const pendingEvents = events.filter(event => new RegExp(event.url).test(tab.url))

  resolve(pendingEvents)
}
