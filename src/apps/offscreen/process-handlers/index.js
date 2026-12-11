import executeCode from './execute-code.process'
import queueChanged from './queue-changed.process'
import cancelCurrentQueueItem from './cancel-current-queue-item.process'
import retryQueueItem from './retry-queue-item.process'
import runCommand from './run-command.process'
import updateTermOpenState from './update-term-open-state.process'

import { processNames } from '@src/constants/process.constants'

export default {
  [processNames.EXECUTE_CODE]: executeCode,
  [processNames.CANCEL_CURRENT_QUEUE_ITEM]: cancelCurrentQueueItem,
  [processNames.QUEUE_CHANGED]: queueChanged,
  [processNames.RETRY_QUEUE_ITEM]: retryQueueItem,
  [processNames.RUN_COMMAND]: runCommand,
  [processNames.UPDATE_TERM_OPEN_STATE]: updateTermOpenState
}
