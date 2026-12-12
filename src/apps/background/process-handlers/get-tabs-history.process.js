import { getTabsHistory } from '@src/browser-api/history.api'

export default (resolve, reject, data) => {
  getTabsHistory(data).then(resolve).catch(reject)
}
