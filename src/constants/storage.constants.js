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
    defaultValue: [defaultColorTheme],
    json: true
  },
  {
    key: storageKeys.CONFIG,
    namespace: storageNamespaces.SYNC,
    defaultValue: configDefaultValues,
    json: true
  },
  {
    key: storageKeys.ALIASES,
    namespace: storageNamespaces.SYNC,
    defaultValue: [],
    json: true
  },
  {
    key: storageKeys.EVENTS,
    namespace: storageNamespaces.SYNC,
    defaultValue: [],
    json: true
  },
  {
    key: storageKeys.ADDONS,
    namespace: storageNamespaces.LOCAL,
    defaultValue: [],
    json: true
  },
  {
    key: storageKeys.PROMPTS,
    namespace: storageNamespaces.SYNC,
    defaultValue: [],
    json: true
  },
  {
    key: storageKeys.TAB,
    namespace: storageNamespaces.SESSION,
    defaultValue: {},
    json: true
  },
  {
    key: storageKeys.QUEUE,
    namespace: storageNamespaces.SESSION,
    defaultValue: [],
    json: true
  },
  {
    key: storageKeys.BANNERS,
    namespace: storageNamespaces.SESSION,
    defaultValue: [],
    json: true
  }
]

export const storageDefsNonExportables = storageDefs.filter(({ key }) =>
  storageKeysNonExportables.includes(key)
)
