import processManager from '@src/libs/process-manager'

import { storageKeys } from '@src/constants/storage.constants'

export const removeBannerById = async id => {
  const banners = await processManager.getStorageValue({ key: storageKeys.BANNERS })
  const newBanners = banners.filter(banner => banner.id !== id)

  await processManager.setStorageValue({ key: storageKeys.BANNERS, value: newBanners })
}
