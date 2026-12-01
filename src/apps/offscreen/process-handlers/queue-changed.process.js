import { notifyQueueChanged } from '@src/apps/offscreen/queue.scheduler'

export default (resolve, _reject, data) => {
  notifyQueueChanged(data?.isTermOpen)
  resolve(null)
}
