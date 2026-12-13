import { createMessageResponse, isMessage } from '@src/helpers/message-transport.helpers'

export const setUpHandlers = (processHandlers, getContext = () => ({})) => {
  return (request, sender, sendResponse) => {
    if (!isMessage(request)) return

    const handler = processHandlers[request.type]

    if (!handler) return

    if (sender?.id !== chrome.runtime.id) {
      sendResponse(
        createMessageResponse(request, {
          error: 'Messages must originate from this extension.'
        })
      )
      return
    }

    const runHandler = async () => {
      let responded = false
      const respond = response => {
        if (responded) return

        responded = true
        sendResponse(response)
      }

      try {
        const context = await getContext(request, sender)

        const handlerResult = handler(
          data => respond(createMessageResponse(request, { data })),
          error => respond(createMessageResponse(request, { error })),
          request.payload,
          context
        )

        if (handlerResult && typeof handlerResult.then === 'function') {
          await handlerResult
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error)

        respond(createMessageResponse(request, { error: message }))
      }
    }

    runHandler()

    return true
  }
}
