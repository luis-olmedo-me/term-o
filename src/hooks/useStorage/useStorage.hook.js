import storage from '@src/libs/storage'
import { useEffect, useState } from 'preact/hooks'

export const useStorage = ({ key }) => {
  const defaultValue = storage.get(key)
  const [value, setValue] = useState(defaultValue)

  useEffect(
    function expectStorageChanges() {
      const handleStorageChanges = () => {
        const newValue = storage.get(key)

        setValue(newValue)
      }

      storage.addEventListener(key, handleStorageChanges)

      return () => storage.removeEventListener(key, handleStorageChanges)
    },
    [key]
  )

  return value
}
