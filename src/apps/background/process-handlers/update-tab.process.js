import { updateTab } from '@src/browser-api/tabs.api'

export default (resolve, reject, data) => {
  const tab = updateTab(data || {})

  tab.then(resolve).catch(reject)
}
