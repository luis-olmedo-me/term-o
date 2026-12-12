import processManager from '@src/libs/process-manager'

import { ensureOffscreenIsActive } from '@background/helpers/offscreen.helpers'

export default async (resolve, reject, data, { sender }) => {
  if (sender.url !== chrome.runtime.getURL('offscreen.html')) {
    reject('Only the offscreen document can request addon code execution.')
    return
  }

  try {
    await ensureOffscreenIsActive()
    resolve(await processManager.executeCode(data))
  } catch (error) {
    reject(error instanceof Error ? error.message : String(error))
  }
}
