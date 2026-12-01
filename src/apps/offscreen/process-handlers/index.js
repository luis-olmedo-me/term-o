import executeCode from './execute-code.process'
import queueChanged from './queue-changed.process'
import runCommand from './run-command.process'

import { processNames } from '@src/constants/process.constants'

export default {
  [processNames.EXECUTE_CODE]: executeCode,
  [processNames.QUEUE_CHANGED]: queueChanged,
  [processNames.RUN_COMMAND]: runCommand
}
