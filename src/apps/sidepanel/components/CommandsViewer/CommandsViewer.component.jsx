import { useEffect, useRef, useState } from 'preact/hooks'

import ColoredText from '@src/components/ColoredText'
import useStorage from '@src/hooks/useStorage'

import { commandStatuses, origins } from '@src/constants/command.constants'
import { configInputIds } from '@src/constants/config.constants'
import { storageKeys } from '@src/constants/storage.constants'
import { fillTemplate } from '@src/helpers/string.helpers'
import { global__scrollable } from '@styles/global.module.scss'
import { AUTOMATED_COMMAND_LABEL } from './CommandsViewer.constants'
import {
  getCaretOffset,
  getClassNameByIndicator,
  getClassNameByOrigin,
  getClassNameByStatus,
  getTokenAt,
  selectToken
} from './CommandsViewer.helpers'
import {
  viewer,
  viewer__command,
  viewer__command___mod_lighted,
  viewer__command___mod_separated,
  viewer__command___mod_truncated,
  viewer__command_auto,
  viewer__line,
  viewer__line___mod_truncated,
  viewer__static_line
} from './CommandsViewer.module.scss'

export const CommandsViewer = ({ commands }) => {
  const wrapper = useRef(null)

  const [expandedIds, setExpandedIds] = useState([])

  const config = useStorage({ key: storageKeys.CONFIG })

  const statusIndicator = config.getValueById(configInputIds.STATUS_INDICATOR)
  const hasStatusBar = config.getValueById(configInputIds.STATUS_BAR)
  const hasStatusLight = config.getValueById(configInputIds.STATUS_LIGHT)
  const hasAssistedSelection = config.getValueById(configInputIds.ASSISTED_SELECTION)
  const isTruncated = config.getValueById(configInputIds.LINE_TRUNCATION)
  const canCopyOnSelection = config.getValueById(configInputIds.COPY_ON_SELECTION)
  const hasSeparator = config.getValueById(configInputIds.COMMAND_SEPARATOR)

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

          return (
            <article
              key={command.id}
              className={`
                ${viewer__command}
                ${getClassNameByStatus(command.status)}
                ${getClassNameByIndicator(statusIndicator)}
                ${hasStatusBar ? getClassNameByOrigin(command.origin) : ''}
                ${hasStatusLight ? viewer__command___mod_lighted : ''}
                ${hasSeparator ? viewer__command___mod_separated : ''}
                ${isTruncated ? viewer__command___mod_truncated : ''}
              `}
            >
              {isAuto && (
                <span
                  className={viewer__command_auto}
                  onClick={() => toggleExpandedById(command.id)}
                />
              )}

              {isAuto && isEvent && (
                <p className={viewer__static_line}>
                  <ColoredText value={fillTemplate(AUTOMATED_COMMAND_LABEL, command.event)} />
                </p>
              )}

              {isExpanded && (
                <p onMouseUp={handleLineMouseUp} className={viewer__line}>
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
          )
        })}
      </section>
    </div>
  )
}

CommandsViewer.propTypes = {
  commands: Array
}
