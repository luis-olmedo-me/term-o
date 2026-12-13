import BackgroundLogo from '@src/svg/background-logo.svg?raw'

import { configInputIds } from '@src/constants/config.constants'
import { defaultStyleMeasures, themeModes, themeVariants } from '@src/constants/themes.constants'
import { getConfigValueByInputId } from './config.helpers'
import { fillTemplate, quotify, toTitleCase } from './string.helpers'
import { isDarkTheme } from './utils.helpers'

export const getColor = color => {
  return `{tfg:${color}}`
}

export const getBgColor = color => {
  return `{tbg:${color}}`
}

export const cleanColors = value => {
  const colorPattern = /\{tfg:[A-Za-z]+\}|\{tbg:[A-Za-z]+\}/g

  return value.replaceAll(colorPattern, '')
}

export const escapeColors = (value = '') => {
  const colorPattern = /\{tfg:[A-Za-z]+\}|\{tbg:[A-Za-z]+\}/g

  return value.replaceAll(colorPattern, character => RegExp.escape(character))
}

export const getAccentColors = (colorThemes, accentName) => {
  const accentNameTitleCase = toTitleCase(accentName)
  const brightAccentName = `bright${accentNameTitleCase}`

  const accent = colorThemes[accentName]
  const brightAccent = colorThemes[brightAccentName]

  return { accent, brightAccent }
}

const createVariablesFromTheme = (theme, pre = null) => {
  let variables = ''

  Object.entries(theme).forEach(([propName, propValue]) => {
    const name = pre ? `${pre}-${propName}` : propName
    const validValue = `${propValue}`

    if (typeof propValue === 'object') {
      variables += createVariablesFromTheme(propValue, name)
      return
    }

    const isHexColor = validValue.startsWith('#')
    const isMeasure = validValue.endsWith('px') || validValue.endsWith('rem')
    const value = isMeasure || isHexColor ? validValue : quotify(validValue)

    variables += `--${name}: ${value}; `
  })

  return variables
}

export const createCssVariablesFromTheme = (theme, selector = ':root') => {
  return `${selector} { ${createVariablesFromTheme(theme)}}`
}

export const createImageVariablesFromTheme = theme => {
  const opacity = theme.mode === themeModes.DARK ? 0.02 : 0.075
  const components = [
    fillTemplate(BackgroundLogo, {
      top: theme.colors.white,
      bottom: theme.colors.white,
      body: theme.colors.accent,
      opacity
    })
  ]

  const urls = components.map(
    component => `url("data:image/svg+xml,${encodeURIComponent(component)}")`
  )

  return `:root { ${urls.map((url, level) => `--url-${level}00: ${url};`).join('')} }`
}

export const getThemeFromConfig = (config, themes) => {
  const currentThemeName = getConfigValueByInputId(config, configInputIds.THEME_NAME)
  const currentTheme = themes.find(theme => theme.name === currentThemeName)

  const themeName = getConfigValueByInputId(config, configInputIds.THEME_NAME)
  const fontFamily = getConfigValueByInputId(config, configInputIds.FONT_FAMILY)
  const fontVariant = getConfigValueByInputId(config, configInputIds.THEME_VARIANT)
  const colorAccent = getConfigValueByInputId(config, configInputIds.COLOR_ACCENT)

  const selectedTheme = themes.find(theme => theme.name === themeName)
  const accentColors = getAccentColors(selectedTheme, colorAccent)
  const isFlatVariant = fontVariant === themeVariants.FLAT

  return {
    ...defaultStyleMeasures,
    ...currentTheme,
    colors: { ...selectedTheme, ...accentColors },
    font: fontFamily,
    mode: isDarkTheme(selectedTheme.background) ? themeModes.DARK : themeModes.LIGHT,
    variant: isFlatVariant ? themeVariants.FLAT : themeVariants.OUTLINED
  }
}
