import CommandDefinition from '@src/models/CommandDefinition'

import { commandNames } from '@src/constants/command.constants'
import { clearHandler } from './clear.handler'

export default new CommandDefinition({
  name: commandNames.CLEAR,
  handler: clearHandler
})
