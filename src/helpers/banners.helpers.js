import { getStorageValue, setStorageValue } from '@src/browser-api/storage.api'
import { storageKeys } from '@src/constants/storage.constants'

export const addBanner = async ({ message, type, id }) => {
  const banners = await getStorageValue(storageKeys.BANNERS)
  const updatedBanners = banners
    .filter(banner => banner.id !== id)
    .concat({ message, type, id })
    .slice(-3)

  await setStorageValue(storageKeys.BANNERS, updatedBanners)
}
