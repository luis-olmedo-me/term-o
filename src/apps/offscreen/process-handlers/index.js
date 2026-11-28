import executeCode from './execute-code.process'
import runCommand from './run-command.process'

import { processNames } from '@src/constants/process.constants'

export default {
  [processNames.EXECUTE_CODE]: executeCode,
  [processNames.RUN_COMMAND]: runCommand
}
