import { reloadTab } from '@src/browser-api/tabs.api'

export default (resolve, reject, data) => {
  const tab = reloadTab(data || {})

  tab.then(resolve).catch(reject)
}
