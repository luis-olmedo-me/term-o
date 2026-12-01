import { closeTab } from '@src/browser-api/tabs.api'

export default (resolve, reject, data) => {
  const tab = closeTab(data || {})

  tab.then(resolve).catch(reject)
}
