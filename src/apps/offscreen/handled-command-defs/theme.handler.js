import processManager from '@src/libs/process-manager'

import { configInputIds } from '@src/constants/config.constants'
import { storageKeys } from '@src/constants/storage.constants'
import { defaultColorTheme } from '@src/constants/themes.constants'
import { createHelpView } from '@src/helpers/command.helpers'
import { getConfigValueByInputId, updateConfigValueIn } from '@src/helpers/config.helpers'
import { formatTheme } from '@src/helpers/format.helpers'

export const themeHandler = async command => {
  const P = name => command.props[name]

  if (P`list`) {
    const themes = await processManager.getStorageValue({ key: storageKeys.THEMES })
    const logs = themes.map(formatTheme)

    command.log(...logs)
  }

  if (P`current`) {
    const config = await processManager.getStorageValue({ key: storageKeys.CONFIG })
    const themeName = getConfigValueByInputId(config, configInputIds.THEME_NAME)

    const log = formatTheme({ name: themeName })

    command.log(log)
  }

  if (P`import`) {
    const newTheme = JSON.parse(P`theme-json`)

    const config = await processManager.getStorageValue({ key: storageKeys.CONFIG })
    const themes = await processManager.getStorageValue({ key: storageKeys.THEMES })
    const alreadyExists = themes.some(set => set.name === newTheme.name)

    if (alreadyExists) throw `The theme "${newTheme.name}" already exists.`

    const newThemes = themes.concat(newTheme)
    const newConfig = updateConfigValueIn(config, configInputIds.THEME_NAME, newTheme.name)

    await processManager.setStorageValue({ key: storageKeys.THEMES, value: newThemes })
    await processManager.setStorageValue({ key: storageKeys.CONFIG, value: newConfig })

    const log = formatTheme(newTheme)

    command.log(log)
  }

  if (P`delete`) {
    const name = P`name`

    const config = await processManager.getStorageValue({ key: storageKeys.CONFIG })
    const themes = await processManager.getStorageValue({ key: storageKeys.THEMES })
    const themeName = getConfigValueByInputId(config, configInputIds.THEME_NAME)

    const alreadyExists = themes.some(set => set.name === name)
    const isDefault = defaultColorTheme.name === name
    const isCurrentTheme = name === themeName

    if (isDefault) throw `The theme "${name}" is a default theme that can not be deleted.`
    if (!alreadyExists) throw `The theme "${name}" does not exist.`

    const newThemes = themes.filter(theme => theme.name !== name)

    if (isCurrentTheme) {
      const newConfig = updateConfigValueIn(
        config,
        configInputIds.THEME_NAME,
        defaultColorTheme.name
      )

      await processManager.setStorageValue({ key: storageKeys.CONFIG, value: newConfig })
    }
    await processManager.setStorageValue({ key: storageKeys.THEMES, value: newThemes })

    const log = formatTheme({ name })

    command.log(log)
  }

  if (P`apply`) {
    const name = P`name`

    const config = await processManager.getStorageValue({ key: storageKeys.CONFIG })
    const themes = await processManager.getStorageValue({ key: storageKeys.THEMES })
    const themeName = getConfigValueByInputId(config, configInputIds.THEME_NAME)

    const alreadyExists = themes.some(set => set.name === name)
    const isCurrentTheme = name === themeName

    if (!alreadyExists) throw `The theme "${name}" is unrecognized.`
    if (isCurrentTheme) throw `The theme "${name}" is already applied.`

    const newConfig = updateConfigValueIn(config, configInputIds.THEME_NAME, name)

    await processManager.setStorageValue({ key: storageKeys.CONFIG, value: newConfig })

    const log = formatTheme({ name })

    command.log(log)
  }

  if (P`help`) createHelpView(command)
}
