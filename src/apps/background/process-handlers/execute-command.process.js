import { getStorageValue1 } from '@src/browser-api/storage.api'
import { configInputIds } from '@src/constants/config.constants'
import { storageKeys } from '@src/constants/storage.constants'
import { createContext } from '@src/helpers/contexts.helpers'
import { getConfigValueByInputId } from '@src/helpers/config.helpers'

export default async (resolve, _reject, data, { commandParser, isTermOpen }) => {
  const { line, origin } = data

  const tab = await getStorageValue1(storageKeys.TAB)
  const config = await getStorageValue1(storageKeys.CONFIG)

  const contextInputValue = getConfigValueByInputId(config, configInputIds.CONTEXT)

  const context = createContext(contextInputValue, tab)
  const commandList = commandParser.read(line)

  commandList.share({ isTermOpen, context, origin, commandList })

  if (!commandList.finished) await commandList.execute()

  resolve(commandList.toJSON())
}
