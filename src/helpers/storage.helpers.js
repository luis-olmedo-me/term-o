import { storageDefs } from '@src/constants/storage.constants'

export const getStorageDefs = key => storageDefs.find(value => value.key === key)

export const createStorageState = value => ({ value, updatedAt: Date.now() })
