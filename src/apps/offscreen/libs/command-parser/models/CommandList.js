import EventListener from '@src/models/EventListener'

import { handledCommandDefinitions } from '@offscreen/handled-command-defs'
import { getCommandListLogs, getCommandListStatus } from '@offscreen/helpers/command.helpers'
import { commandNames } from '@src/constants/command.constants'
import { throwParamsError } from '@src/helpers/command.helpers'
import { createUUIDv4 } from '@src/helpers/utils.helpers'

const outputDefinition = handledCommandDefinitions.find(def => def.name === commandNames.OUTPUT)

export default class CommandList extends EventListener {
  constructor({ metadata }) {
    super()

    this._id = createUUIDv4()
    this._nodes = []
    this._shared = metadata
  }

  get status() {
    return getCommandListStatus(this._nodes)
  }

  get(key) {
    return this._shared[key] ?? null
  }

  add(newItem) {
    this._nodes = this._nodes.concat(newItem)
  }

  share(newSharedData) {
    this._shared = { ...this._shared, ...newSharedData }

    return this
  }

  preloadParams(params) {
    const preCommand = outputDefinition.create().mock({ log: true, value: params })

    this._nodes = [preCommand, ...this._nodes]

    return this
  }

  async execute({ signal } = {}) {
    const onUpdate = this._onUpdate.bind(this)
    const originalNodes = this._nodes

    for (let index = 0; index < originalNodes.length; index++) {
      if (signal?.aborted) break

      const command = originalNodes[index]
      const previousCommand = originalNodes[index - 1]

      const hasArgsPending = command.hasArgsPending
      const hasPreviousCommand = Boolean(previousCommand)
      const hasPreviousParams = hasPreviousCommand && Boolean(previousCommand.logs.length)

      if (command.failed) break
      command.share(this._shared)
      command.addEventListener('update', onUpdate)

      try {
        if (!hasPreviousCommand && hasArgsPending) throwParamsError(command)
        else if (!hasPreviousParams && hasArgsPending) throwParamsError(command)
        else if (hasArgsPending) await command.executePerLogs(previousCommand, { signal })
        else await command.execute()
      } finally {
        command.removeEventListener('update', onUpdate)
      }

      if (signal?.aborted || command.failed) break
    }

    onUpdate()
  }

  cutFrom(id) {
    const indexCut = this._nodes.findIndex(node => node.id === id)

    if (indexCut === -1) return
    this._nodes = this._nodes.slice(indexCut)
  }

  toJSON(options = {}) {
    const { flat } = options

    return {
      id: this._id,
      status: this.status,
      logs: getCommandListLogs(this._nodes, { flat }),
      context: this.get('context'),
      origin: this.get('origin'),
      title: this.get('title'),
      event: this.get('event')
    }
  }

  _onUpdate() {
    this.dispatchEvent('update', this)
  }
}
