import { deleteTabsHistory } from '@src/browser-api/history.api'

export default (resolve, reject, data) => {
  deleteTabsHistory(data).then(resolve).catch(reject)
}
