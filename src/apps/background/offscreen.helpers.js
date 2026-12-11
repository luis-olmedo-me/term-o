let offscreenCreation

export const ensureOffscreenIsActive = async () => {
  const exists = await chrome.offscreen.hasDocument()

  if (exists) return
  if (offscreenCreation) return offscreenCreation

  offscreenCreation = chrome.offscreen.createDocument({
    url: 'offscreen.html',
    reasons: ['IFRAME_SCRIPTING'],
    justification: 'Secure execution of dynamic code inside a sandboxed iframe.'
  })

  try {
    await offscreenCreation
  } finally {
    offscreenCreation = null
  }
}
