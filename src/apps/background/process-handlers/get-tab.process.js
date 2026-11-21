import { getTab } from '@src/browser-api/tabs.api'

export default (resolve, reject, data) => {
  getTab({ tabId: data.tabId }).then(resolve).catch(reject)
}
