import { useCallback, useRef } from 'preact/hooks'

import Banners from '@sidepanel/components/Banners'
import CommandsViewer from '@sidepanel/components/CommandsViewer'
import Prompt from '@sidepanel/components/Prompt'
import Button, { buttonVariants } from '@src/components/Button'
import useStorage from '@src/hooks/useStorage'
import Adjust from '@src/icons/Adjust.icon'
import Close from '@src/icons/Close.icon'
import Stop from '@src/icons/Stop.icon'
import processManager from '@src/libs/process-manager'

import { getUIQueue, isQueueItemInProgress } from '@sidepanel/helpers/queue.helpers'
import { buttonSizes } from '@src/components/Button/Button.constants'
import { origins } from '@src/constants/command.constants'
import { configInputIds } from '@src/constants/config.constants'
import { iconSizes } from '@src/constants/icon.constants'
import { storageKeys } from '@src/constants/storage.constants'
import { getConfigValueByInputId } from '@src/helpers/config.helpers'
import { createContext } from '@src/helpers/contexts.helpers'
import {
  handleCancelCurrent,
  handleGearClick,
  handleRefreshClick,
  handleRetry
} from './Terminal.helpers'
import { terminal, terminal__header, terminal__header_buttons } from './Terminal.module.scss'

export const Terminal = () => {
  const inputRef = useRef(null)

  const tab = useStorage({ key: storageKeys.TAB })
  const aliases = useStorage({ key: storageKeys.ALIASES })
  const config = useStorage({ key: storageKeys.CONFIG })
  const queue = useStorage({ key: storageKeys.QUEUE })
  const addons = useStorage({ key: storageKeys.ADDONS })

  const rawContext = getConfigValueByInputId(config, configInputIds.CONTEXT)

  const focusOnPrompt = useCallback(() => {
    inputRef.current?.focus()
  }, [])

  const removePromptFocusEvent = () => {
    window.removeEventListener('keydown', focusOnPrompt)
  }

  const WaitForKeyPressToFocusOnPrompt = () => {
    removePromptFocusEvent()
    window.addEventListener('keydown', focusOnPrompt)
  }

  const handleEnter = async value => {
    try {
      await processManager.addQueueItem({ line: value, origin: origins.MANUAL })
    } catch (error) {
      console.error('Unable to add command to the queue.', error)
    }

    focusOnPrompt()
  }

  const context = createContext(rawContext, tab)

  const handleMouseUp = () => {
    const selectedText = window.getSelection().toString()

    if (!selectedText) {
      removePromptFocusEvent()
      focusOnPrompt()
    }
  }

  const currentQueue = getUIQueue(queue.managed)
  const isQueueInProgress = isQueueItemInProgress(queue.managed)

  return (
    <div className={terminal} onMouseUp={handleMouseUp}>
      <Banners />

      <header className={terminal__header}>
        {isQueueInProgress && (
          <Button
            Icon={Stop}
            onClick={handleCancelCurrent}
            variant={buttonVariants.GHOST}
            size={buttonSizes.NORMAL}
            iconSize={iconSizes.XS}
            className={terminal__header_buttons}
          />
        )}

        <Button
          Icon={Close}
          onClick={handleRefreshClick}
          variant={buttonVariants.GHOST}
          size={buttonSizes.NORMAL}
          iconSize={iconSizes.XS}
          className={terminal__header_buttons}
        />

        <Button
          Icon={Adjust}
          onClick={handleGearClick}
          variant={buttonVariants.GHOST}
          size={buttonSizes.NORMAL}
          iconSize={iconSizes.XS}
          className={terminal__header_buttons}
        />
      </header>

      <CommandsViewer commands={currentQueue} onRetry={handleRetry} />

      <Prompt
        inputRef={inputRef}
        onEnter={handleEnter}
        onBlur={WaitForKeyPressToFocusOnPrompt}
        onFocus={removePromptFocusEvent}
        loading={isQueueInProgress}
        context={context}
        aliases={aliases}
        addons={addons}
        name="terminal-prompt"
      />
    </div>
  )
}
