import { useEffect, useRef, useState } from 'preact/hooks'

import ColoredText from '@src/components/ColoredText'
import useDebouncedCallback from '@src/hooks/useDebouncedCallback'
import useStorage from '@src/hooks/useStorage'
import Logo from '@src/icons/Logo.icon'
import storage from '@src/libs/storage'

import { eventNames } from '@sidepanel/constants/events.constants'
import { configInputIds } from '@src/constants/config.constants'
import { iconSizes } from '@src/constants/icon.constants'
import { storageKeys } from '@src/constants/storage.constants'
import { getConfigValueByInputId } from '@src/helpers/config.helpers'
import { insert } from '@src/helpers/string.helpers'
import { createSuggestion } from './Prompt.helpers'
import {
  prompt,
  prompt__input,
  prompt__input_line,
  prompt__line,
  prompt__line___state_loading,
  prompt__line___state_requesting,
  prompt__mark,
  prompt__mark_logo,
  prompt__mark_logo___mod_loading,
  prompt__overlay,
  prompt__real_input,
  prompt__real_input___state_loading,
  prompt__real_input___state_requesting,
  prompt__suggestion,
  prompt__suggestion___state_requesting
} from './Prompt.module.scss'

export const Prompt = ({
  onEnter,
  onFocus,
  onBlur,
  inputRef,
  context,
  name,
  aliases,
  addons,
  loading = false
}) => {
  const [value, setValue] = useState('')
  const [suggestion, setSuggestion] = useState('')
  const [historialIndex, setHistorialIndex] = useState(0)
  const [caret, setCaret] = useState(0)
  const [isRequesting, setIsRequesting] = useState(false)

  const overlayRef = useRef(null)

  const prompts = useStorage({ key: storageKeys.PROMPTS })
  const config = useStorage({ key: storageKeys.CONFIG })

  const historialSize = getConfigValueByInputId(config.values, configInputIds.HISTORIAL_SIZE)

  const calculateSuggestion = useDebouncedCallback(
    (value, caret, aliases, addons) => {
      const newSuggestion = createSuggestion(value, caret, aliases, addons)

      setSuggestion(newSuggestion)
    },
    [],
    200
  )

  useEffect(function expectForRequests() {
    const handleRequestSend = () => setIsRequesting(true)

    window.addEventListener(eventNames.REQUEST_SEND, handleRequestSend)

    return () => {
      setIsRequesting(false)
      window.removeEventListener(eventNames.REQUEST_SEND, handleRequestSend)
    }
  }, [])

  useEffect(
    function changeSuggestion() {
      if (caret === null) return
      if (isRequesting) return
      let debounceTimeoutId = null

      const calculate = async () => {
        debounceTimeoutId = calculateSuggestion(value, caret, aliases, addons)
      }

      calculate()

      return () => clearTimeout(debounceTimeoutId)
    },
    [caret, value, isRequesting, aliases, addons]
  )

  const syncScroll = () => {
    overlayRef.current.scrollLeft = inputRef.current.scrollLeft
  }

  const addHistoryValueConditionally = targetValue => {
    storage.set(storageKeys.PROMPTS, oldPrompts => {
      const lastHistoryValue = oldPrompts.at(-1)
      const isRepeatedAtEnd = lastHistoryValue === targetValue
      const newHistory = isRepeatedAtEnd ? oldPrompts : [...oldPrompts, targetValue]

      return newHistory.slice(historialSize * -1)
    })
  }

  const handleKeyDown = event => {
    const key = event.key
    const targetValue = event.target.value

    setSuggestion('')

    if (key === 'Enter' && isRequesting && targetValue) {
      const requestEvent = new CustomEvent(eventNames.REQUEST_SOLVED, { detail: targetValue })

      window.dispatchEvent(requestEvent)
      setHistorialIndex(0)
      setIsRequesting(false)
      setValue('')

      return
    }

    if (key === 'Tab' && !suggestion) {
      event.preventDefault()

      return
    }

    if (key === 'Tab' && suggestion) {
      event.preventDefault()
      const newValue = insert(targetValue, caret, suggestion)
      const newCaret = caret + suggestion.length

      setValue(newValue)
      requestAnimationFrame(() => inputRef.current.setSelectionRange(newCaret, newCaret))

      return
    }

    if (key === 'ArrowUp') {
      event.preventDefault()
      const newIndex = historialIndex - 1
      const canBeStored = newIndex * -1 <= prompts.length

      if (canBeStored) {
        setHistorialIndex(newIndex)
        setValue(newIndex === 0 ? '' : prompts.at(newIndex))
      }

      return
    }

    if (key === 'ArrowDown') {
      event.preventDefault()
      const newIndex = historialIndex + 1
      const canBeStored = newIndex <= 0

      if (canBeStored) {
        setHistorialIndex(newIndex)
        setValue(newIndex === 0 ? '' : prompts.at(newIndex))
      }

      return
    }

    if (loading) return

    if (key === 'Enter' && targetValue) {
      onEnter(targetValue)
      addHistoryValueConditionally(targetValue)
      setHistorialIndex(0)
      setValue('')

      return
    }

    if (historialIndex) setHistorialIndex(0)
  }

  const handleChange = event => {
    syncScroll()
    setValue(event.target.value)
  }

  const handleKeyUp = event => {
    const isSelecting = event.target.selectionEnd !== event.target.selectionStart

    syncScroll()
    setCaret(isSelecting ? null : event.target.selectionStart)
  }

  const start = caret !== null ? value.slice(0, caret) : value
  const end = caret !== null ? value.slice(caret) : ''
  const isLoading = loading && !isRequesting

  return (
    <div className={prompt}>
      <p
        className={`
          ${prompt__line}
          ${isLoading ? prompt__line___state_loading : ''}
          ${isRequesting ? prompt__line___state_requesting : ''}
        `}
      >
        <ColoredText value={context} />
      </p>

      <div className={prompt__input_line}>
        {historialIndex ? (
          <span className={prompt__mark}>{historialIndex}</span>
        ) : (
          <Logo
            size={iconSizes.XS}
            monocromatic={!isLoading}
            className={`
              ${prompt__mark_logo}
              ${isLoading ? prompt__mark_logo___mod_loading : ''}
            `}
          />
        )}

        <div className={prompt__input}>
          <div ref={overlayRef} className={prompt__overlay}>
            {start}
            <span
              className={`
                ${prompt__suggestion}
                ${isRequesting ? prompt__suggestion___state_requesting : ''}
              `}
            >
              {isRequesting && !value ? 'Input required to proceed…' : suggestion}
            </span>
            {end}
          </div>

          <input
            spellCheck="false"
            ref={inputRef}
            name={name}
            type="text"
            value={value}
            onInput={handleChange}
            onKeyDown={handleKeyDown}
            onKeyUp={handleKeyUp}
            onFocus={onFocus}
            onBlur={onBlur}
            onScroll={syncScroll}
            className={`
              ${prompt__real_input}
              ${isLoading ? prompt__real_input___state_loading : ''}
              ${isRequesting ? prompt__real_input___state_requesting : ''}
            `}
          />
        </div>
      </div>
    </div>
  )
}

Prompt.propTypes = {
  onEnter: Function,
  onFocus: Function,
  onBlur: Function,
  inputRef: Object,
  context: String,
  loading: Boolean,
  name: String,
  aliases: Array,
  addons: Array
}
