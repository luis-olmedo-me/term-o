import useStorage from '@src/hooks/useStorage'

import { configInputIds } from '@src/constants/config.constants'
import { storageKeys } from '@src/constants/storage.constants'
import { getConfigValueByInputId } from '@src/helpers/config.helpers'
import {
  createCssVariablesFromTheme,
  createImageVariablesFromTheme,
  getThemeFromConfig
} from '@src/helpers/themes.helpers'
import { getClassNameByInputsCaret } from './ThemeProvider.helpers'
import { provider } from './ThemeProvider.module.scss'

export const ThemeProvider = ({ children }) => {
  const config = useStorage({ key: storageKeys.CONFIG })
  const themes = useStorage({ key: storageKeys.THEMES })

  const caretShape = getConfigValueByInputId(config.values, configInputIds.CARET_SHAPE)
  const theme = getThemeFromConfig(config.values, themes)

  return (
    <div
      id="theme-provider"
      data-inputs-caret={caretShape}
      className={`
        ${provider}
        ${getClassNameByInputsCaret(caretShape)}
        theme-provider-mode-${theme.mode}
        theme-provider-variant-${theme.variant}
      `}
    >
      <style>
        {createCssVariablesFromTheme(theme)}
        {createImageVariablesFromTheme(theme)}
      </style>

      {children}
    </div>
  )
}

ThemeProvider.propTypes = {
  value: Object,
  children: Array
}
