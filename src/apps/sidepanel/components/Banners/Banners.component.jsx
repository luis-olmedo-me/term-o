import useStorage from '@src/hooks/useStorage'

import { removeBannerById } from '@sidepanel/helpers/banners.helpers'
import { BANNER_DURATION } from '@src/constants/banners.constants'
import { iconSizes } from '@src/constants/icon.constants'
import { storageKeys } from '@src/constants/storage.constants'
import { useEffect } from 'preact/hooks'
import { getClassNameByBannerType, getIconByBannerType } from './Banners.helpers'
import { banners__banner, banners__container } from './Banners.module.scss'

export const Banners = () => {
  const banners = useStorage({ key: storageKeys.BANNERS })

  useEffect(
    function removeBanners() {
      const timeoutIds = banners.values.map(banner =>
        setTimeout(() => removeBannerById(banner.id), BANNER_DURATION)
      )

      return () => timeoutIds.forEach(clearTimeout)
    },
    [banners.values]
  )

  const hasBanners = banners.values.length > 0

  return (
    hasBanners && (
      <div className={banners__container}>
        {banners.values.map(({ id, message, type }) => {
          const classNameByType = getClassNameByBannerType(type)
          const IconByType = getIconByBannerType(type)

          return (
            <p
              key={id}
              className={`${banners__banner} ${classNameByType}`}
              onClick={() => banners.remove(id)}
            >
              <IconByType size={iconSizes.XXS} />

              <span>{message}</span>
            </p>
          )
        })}
      </div>
    )
  )
}

Banners.propTypes = {}
