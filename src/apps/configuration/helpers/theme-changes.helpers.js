import { storageKeys } from '@src/constants/storage.constants'
import { webElements } from '@src/constants/web-elements.constants'
import { getThemeFromConfig } from '@src/helpers/themes.helpers'

export const handleThemeChanges = updatedStorage => {
  const config = updatedStorage.get(storageKeys.CONFIG)
  const themes = updatedStorage.get(storageKeys.THEMES)

  const theme = getThemeFromConfig(config, themes)

  Object.values(webElements).forEach(name => {
    const elements = document.querySelectorAll(name)

    elements.forEach(element => {
      const themeEvent = new CustomEvent('themechange', { detail: { theme } })

      element.dispatchEvent(themeEvent)
    })
  })
}
