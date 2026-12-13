import { createTab } from '@src/browser-api/tabs.api'

export default (resolve, reject, data) => {
  const tab = createTab(data || {})

  tab.then(resolve).catch(reject)
}
