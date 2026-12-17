import { render } from 'preact'

import storage from '@src/libs/storage'

import Preferences from '@configuration/components/Preferences'
import StorageProvider from '@src/providers/StorageProvider'
import ThemeProvider from '@src/providers/ThemeProvider'
import './index.scss'

import { handleThemeChanges } from '@configuration/helpers/theme-changes.helpers'
import { storageKeys } from '@src/constants/storage.constants'
import { importWebComponents } from '@src/helpers/web-components.helpers'

importWebComponents()

storage.addEventListener(storageKeys.CONFIG, handleThemeChanges)

render(
  <StorageProvider>
    <ThemeProvider>
      <Preferences />
    </ThemeProvider>
  </StorageProvider>,
  document.getElementById('root')
)
