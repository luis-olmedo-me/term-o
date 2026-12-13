import { updateTermOpenState } from '@src/apps/offscreen/queue.scheduler'

export default (resolve, _reject, data) => {
  updateTermOpenState(data?.isTermOpen)
  resolve(null)
}
