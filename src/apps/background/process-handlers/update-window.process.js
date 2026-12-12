import { updateWindow } from '@src/browser-api/windows.api'

export default (resolve, reject, data) => {
  const window = updateWindow(data || {})

  window.then(resolve).catch(reject)
}
