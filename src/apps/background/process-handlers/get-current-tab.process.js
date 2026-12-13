import { getCurrentTab } from '@src/browser-api/tabs.api'

export default (resolve, reject) => {
  const tab = getCurrentTab()

  tab.then(resolve).catch(reject)
}
