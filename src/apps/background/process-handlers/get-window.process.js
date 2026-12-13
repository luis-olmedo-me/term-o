import { getWindow } from '@src/browser-api/windows.api'

export default (resolve, reject, data) => {
  const window = getWindow(data || {})

  window.then(resolve).catch(reject)
}
