import { useEffect, useRef, useState } from 'preact/hooks'

import Button, { buttonVariants } from '@src/components/Button'
import { buttonSizes } from '@src/components/Button/Button.constants'
import ColoredText from '@src/components/ColoredText'
import useStorage from '@src/hooks/useStorage'
import Chevron from '@src/icons/Chevron.icon'
import Restart from '@src/icons/Restart.icon'

import { commandStatuses, origins } from '@src/constants/command.constants'
import { configInputIds } from '@src/constants/config.constants'
import { iconSizes } from '@src/constants/icon.constants'
import { retryableQueueStatuses } from '@src/constants/queue.constants'
import { storageKeys } from '@src/constants/storage.constants'
import { getConfigValueByInputId } from '@src/helpers/config.helpers'
import { fillTemplate } from '@src/helpers/string.helpers'
import { global__scrollable } from '@styles/global.module.scss'
import { AUTOMATED_COMMAND_LABEL } from './CommandsViewer.constants'
import {
  getCaretOffset,
  getClassNameByIndicator,
  getClassNameByStatus,
  getTokenAt,
  selectToken
} from './CommandsViewer.helpers'
import {
  command__button,
  command__mark,
  command__mark___state_open,
  viewer,
  viewer__command,
  viewer__command___mod_auto,
  viewer__command___mod_collapsed,
  viewer__command___mod_lighted,
  viewer__command___mod_truncated,
  viewer__command_wrapper,
  viewer__command_wrapper___mod_event,
  viewer__command_wrapper___mod_separated,
  viewer__line,
  viewer__line___mod_truncated,
  viewer__retry,
  viewer__static_line
} from './CommandsViewer.module.scss'

export const CommandsViewer = ({ commands, onRetry }) => {
  const wrapper = useRef(null)

  const [expandedIds, setExpandedIds] = useState([])

  const config = useStorage({ key: storageKeys.CONFIG })

  const statusIndicator = getConfigValueByInputId(config.values, configInputIds.STATUS_INDICATOR)
  const hasStatusLight = getConfigValueByInputId(config.values, configInputIds.STATUS_LIGHT)
  const isTruncated = getConfigValueByInputId(config.values, configInputIds.LINE_TRUNCATION)
  const hasSeparator = getConfigValueByInputId(config.values, configInputIds.COMMAND_SEPARATOR)
  const hasAssistedSelection = getConfigValueByInputId(
    config.values,
    configInputIds.ASSISTED_SELECTION
  )
  const canCopyOnSelection = getConfigValueByInputId(
    config.values,
    configInputIds.COPY_ON_SELECTION
  )

  useEffect(
    function listenUpdates() {
      const commandElements = wrapper.current?.children
      const lastCommandElement = commandElements.item(commandElements.length - 1)

      const timeoutId = setTimeout(
        () => lastCommandElement?.scrollIntoView({ behavior: 'smooth', block: 'end' }),
        0
      )

      return () => clearTimeout(timeoutId)
    },
    [commands]
  )

  const handleLineMouseUp = event => {
    let line = event.target
    const selection = window.getSelection().toString()

    if (!hasAssistedSelection || selection || line.tagName === 'P') {
      if (canCopyOnSelection && selection) navigator.clipboard.writeText(selection)

      return
    }

    while (line && line.tagName !== 'P') {
      line = line.parentElement
    }

    const text = line.textContent
    const offset = getCaretOffset(line, event)

    const result = getTokenAt(text, offset)

    if (result) {
      selectToken(line, result.start, result.end)

      if (canCopyOnSelection) navigator.clipboard.writeText(result.token)
    }
  }

  const toggleExpandedById = commandId => {
    const newExpandedIds = expandedIds.includes(commandId)
      ? expandedIds.filter(id => id !== commandId)
      : expandedIds.concat(commandId)

    setExpandedIds(newExpandedIds)
  }

  return (
    <div className={`${global__scrollable} ${viewer}`}>
      <section ref={wrapper}>
        {commands.map((command, commandIndex) => {
          const hasErrorMessage = command.status === commandStatuses.ERROR
          const isAuto = command.origin === origins.AUTO
          const isEvent = command.event !== null
          const isExpanded = !isAuto || expandedIds.includes(command.id)
          const canRetry = retryableQueueStatuses.includes(command.queueStatus)

          return (
            <div
              key={command.id}
              className={`
                ${viewer__command_wrapper}
                ${isEvent ? viewer__command_wrapper___mod_event : ''}
                ${hasSeparator ? viewer__command_wrapper___mod_separated : ''}
              `}
            >
              <article
                className={`
                  ${viewer__command}
                  ${getClassNameByStatus(command.status)}
                  ${getClassNameByIndicator(statusIndicator)}
                  ${hasStatusLight ? viewer__command___mod_lighted : ''}
                  ${isTruncated ? viewer__command___mod_truncated : ''}
                  ${isAuto && !isExpanded ? viewer__command___mod_collapsed : ''}
                  ${isAuto ? viewer__command___mod_auto : ''}
                `}
              >
                {isAuto && isEvent && (
                  <p className={viewer__static_line}>
                    <ColoredText value={fillTemplate(AUTOMATED_COMMAND_LABEL, command.event)} />

                    <button
                      className={command__button}
                      onClick={() => toggleExpandedById(command.id)}
                    >
                      <Chevron
                        size={iconSizes.XXS}
                        className={`
                          ${command__mark}
                          ${isExpanded ? command__mark___state_open : ''}
                        `}
                      />
                    </button>
                  </p>
                )}

                {isExpanded && (
                  <p onMouseUp={handleLineMouseUp} className={viewer__line}>
                    {canRetry && (
                      <Button
                        Icon={Restart}
                        onClick={() => onRetry(command.queueItemId)}
                        variant={buttonVariants.OUTLINED}
                        size={buttonSizes.SMALL}
                        iconSize={iconSizes.XS}
                        className={viewer__retry}
                      />
                    )}

                    <ColoredText value={command.context} />
                  </p>
                )}

                {isExpanded && (
                  <p
                    onMouseUp={handleLineMouseUp}
                    className={`
                      ${viewer__line}
                      ${isTruncated ? viewer__line___mod_truncated : ''}
                    `}
                  >
                    {command.title}
                  </p>
                )}

                {isExpanded &&
                  command.logs.map((log, index) => {
                    const isLastItem = index === command.logs.length - 1
                    const isLastErrorMessage = isLastItem && hasErrorMessage
                    const isTruncatedMessage = isTruncated && !isLastErrorMessage

                    return (
                      <p
                        key={`${commandIndex}-${index}`}
                        onMouseUp={handleLineMouseUp}
                        className={`
                          ${viewer__line}
                          ${isTruncatedMessage ? viewer__line___mod_truncated : ''}
                        `}
                      >
                        <ColoredText value={log} />
                      </p>
                    )
                  })}
              </article>
            </div>
          )
        })}
      </section>
    </div>
  )
}

CommandsViewer.propTypes = {
  commands: Array,
  onRetry: Function
}
