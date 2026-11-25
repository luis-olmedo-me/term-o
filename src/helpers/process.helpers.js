export const setUpHandlers = (processHandlers, getContext = () => ({})) => {
  return (request, sender, sendResponse) => {
    const handler = processHandlers[request.type]

    if (!handler) return

    if (sender?.id !== chrome.runtime.id) {
      sendResponse({ status: 'error', error: 'Messages must originate from this extension.' })
      return
    }

    const { data } = request.data || {}
    const runHandler = async () => {
      try {
        const context = await getContext(request, sender)

        handler(
          data => sendResponse({ status: 'ok', data }),
          error => sendResponse({ status: 'error', error }),
          data,
          context
        )
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error)

        sendResponse({ status: 'error', error: message })
      }
    }

    runHandler()

    return true
  }
}
