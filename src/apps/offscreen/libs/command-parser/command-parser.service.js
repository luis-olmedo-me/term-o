import EventListener from '@src/models/EventListener'
import CommandList from './models/CommandList'

import { handledCommandDefinitions } from '@offscreen/handled-command-defs'
import { commandNames } from '@src/constants/command.constants'
import { getArgs, splitBy } from '@src/helpers/arguments.helpers'
import { getHighestTitleCountInDefinitions } from '@src/helpers/command.helpers'
import { truncate } from '@src/helpers/string.helpers'

const errorDefinition = handledCommandDefinitions.find(def => def.name === commandNames.ERROR)

export class CommandParser extends EventListener {
  constructor(definitions) {
    super()

    this.defaultDefinitions = definitions
    this.definitions = definitions
    this.aliases = []
  }

  useExternalDefinitions(newDefinitions) {
    if (newDefinitions.length) this.definitions = this.defaultDefinitions.concat(newDefinitions)
  }

  useAliases(aliases) {
    this.aliases = aliases
  }

  read(rawCompleteLine) {
    const completeLine = this._solveAliases(rawCompleteLine)
    const segments = splitBy(completeLine, '&&')
    const commandChain = new CommandList({
      metadata: {
        highestTitleCount: getHighestTitleCountInDefinitions(this.definitions),
        title: rawCompleteLine
      }
    })

    for (let segment of segments) {
      const command = this._build(segment)

      commandChain.add(command)
      if (command.failed) break
    }

    return commandChain
  }

  _build(fragment) {
    const [name, ...scriptArgs] = getArgs(fragment)

    const definition = this.definitions.find(definition => definition.name === name)
    const cleanedName = name.replace('"', '\\"')

    if (!definition) {
      const error = errorDefinition.create()
      const truncatedName = truncate(cleanedName, 30)

      error.mock({ create: true, title: `The command "${truncatedName}" is unrecognized.` })

      return error
    }

    return definition.create().prepare(scriptArgs)
  }

  _solveAliases(script) {
    const fragments = splitBy(script, '&&')

    const fragmentsWithAliases = fragments.map(fragment => {
      const [name, ...scriptArgs] = getArgs(fragment)
      const aliasFound = this.aliases.find(alias => alias.key === name)?.value || null

      return [aliasFound || name, ...scriptArgs].join(' ')
    })

    return fragmentsWithAliases.join(' && ')
  }
}
