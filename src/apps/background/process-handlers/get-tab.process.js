import { getTab } from '@src/browser-api/tabs.api'

export default (resolve, reject, data) => {
  const tab = getTab({ tabId: data.tabId })

  tab.then(resolve).catch(reject)
}
