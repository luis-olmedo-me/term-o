import { getTabsSearch } from '@src/browser-api/tabs.api'

export default (resolve, reject, data) => {
  const tabs = getTabsSearch(data || {})

  tabs.then(resolve).catch(reject)
}
