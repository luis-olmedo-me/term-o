import { configDefaultValues } from './config.constants'
import { defaultColorTheme } from './themes.constants'

export const storageKeys = {
  ALIASES: 'aliases',
  CONFIG: 'config',
  EVENTS: 'events',
  ADDONS: 'addons',
  PROMPTS: 'prompts',
  THEMES: 'themes',
  TAB: 'tab',
  QUEUE: 'queue',
  BANNERS: 'banners'
}

export const storageNamespaces = {
  LOCAL: 'local',
  SESSION: 'session',
  COOKIE: 'cookie',
  SYNC: 'sync'
}

export const storageKeysNonResetables = [storageKeys.TAB]

export const storageKeysNonExportables = [
  storageKeys.TAB,
  storageKeys.PROMPTS,
  storageKeys.QUEUE,
  storageKeys.ADDONS
]

export const storageDefs = [
  {
    key: storageKeys.THEMES,
    namespace: storageNamespaces.SYNC,
    defaultValue: [defaultColorTheme]
  },
  {
    key: storageKeys.CONFIG,
    namespace: storageNamespaces.SYNC,
    defaultValue: configDefaultValues
  },
  {
    key: storageKeys.ALIASES,
    namespace: storageNamespaces.SYNC,
    defaultValue: []
  },
  {
    key: storageKeys.EVENTS,
    namespace: storageNamespaces.SYNC,
    defaultValue: []
  },
  {
    key: storageKeys.ADDONS,
    namespace: storageNamespaces.LOCAL,
    defaultValue: []
  },
  {
    key: storageKeys.PROMPTS,
    namespace: storageNamespaces.SYNC,
    defaultValue: []
  },
  {
    key: storageKeys.TAB,
    namespace: storageNamespaces.SESSION,
    defaultValue: {}
  },
  {
    key: storageKeys.QUEUE,
    namespace: storageNamespaces.SESSION,
    defaultValue: []
  },
  {
    key: storageKeys.BANNERS,
    namespace: storageNamespaces.SESSION,
    defaultValue: []
  }
]

export const storageDefsNonExportables = storageDefs.filter(({ key }) =>
  storageKeysNonExportables.includes(key)
)
