import commandBases from '@src/commands'
import CommandParser from '@src/libs/command-parser/manual'
import processManager from '@src/libs/process-manager'

import { convertAddonsToCommands } from '@offscreen/helpers/addons.helpers'
import { executeCode } from '@offscreen/helpers/execute-code.helpers'
import { origins } from '@src/constants/command.constants'
import { configInputIds } from '@src/constants/config.constants'
import { storageKeys } from '@src/constants/storage.constants'
import { getConfigValueByInputId } from '@src/helpers/config.helpers'
import { createContext } from '@src/helpers/contexts.helpers'

const commandParser = new CommandParser(commandBases)

export const executeNestedCommand = async ({ line, origin, isTermOpen }) => {
  if (typeof line !== 'string' || !line || !Object.values(origins).includes(origin)) {
    throw new Error('Invalid command execution request.')
  }

  const [aliases, addons, tab, config] = await Promise.all([
    processManager.getStorageValue({ key: storageKeys.ALIASES }),
    processManager.getStorageValue({ key: storageKeys.ADDONS }),
    processManager.getStorageValue({ key: storageKeys.TAB }),
    processManager.getStorageValue({ key: storageKeys.CONFIG })
  ])
  const executeAddonCode = data => {
    return executeCode(data, nestedData =>
      executeNestedCommand({
        ...nestedData,
        isTermOpen
      })
    )
  }

  const externalBases = convertAddonsToCommands(addons, executeAddonCode)
  const contextInput = getConfigValueByInputId(config, configInputIds.CONTEXT)

  commandParser.setAliases(aliases)
  commandParser.setExternalBases(externalBases)

  const commandList = commandParser.read(line)
  const context = createContext(contextInput, tab)

  commandList.share({
    isTermOpen,
    context,
    origin,
    commandList
  })

  if (!commandList.finished) await commandList.execute()

  return commandList.toJSON()
}
