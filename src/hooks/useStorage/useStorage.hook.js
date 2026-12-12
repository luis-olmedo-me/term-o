import storage from '@src/libs/storage'
import { useEffect, useState } from 'preact/hooks'

export const useStorage = ({ key }) => {
  const defaultValue = storage.get(key)
  const [state, setState] = useState(defaultValue)

  useEffect(
    function expectStorageChanges() {
      const handleStorageChanges = updatedStorage => {
        const newState = updatedStorage.get(key)

        setState(newState)
      }

      storage.addEventListener(key, handleStorageChanges)

      return () => storage.removeEventListener(key, handleStorageChanges)
    },
    [key]
  )

  return state
}
