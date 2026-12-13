import { cancelCurrentQueueItem } from '@src/apps/offscreen/queue.scheduler'

export default resolve => {
  resolve(cancelCurrentQueueItem())
}
