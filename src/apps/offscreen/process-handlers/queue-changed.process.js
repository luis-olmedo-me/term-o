import { notifyQueueChanged } from '@src/apps/offscreen/queue.scheduler'

let lastQueueRevision

export default (resolve, _reject, data) => {
  const queueRevision = data?.queueRevision ?? null

  if (typeof lastQueueRevision !== 'undefined' && lastQueueRevision === queueRevision) {
    resolve(null)
    return
  }

  lastQueueRevision = queueRevision
  notifyQueueChanged()
  resolve(null)
}
