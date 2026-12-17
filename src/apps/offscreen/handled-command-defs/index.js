import commandDefinitions from '@src/commands-defs'

const handlerModules = import.meta.glob('./*.handler.js', { eager: true })
let errors = []

export const handledCommandDefinitions = commandDefinitions.map(def => {
  const definition = def.copy()
  const modulePath = `./${definition.name}.handler.js`
  const handlerModule = handlerModules[modulePath]

  if (!handlerModule) {
    errors.push(`Handler for command "${definition.name}" not found at "${modulePath}".`)

    return definition
  }

  const handler = handlerModule[`${definition.name}Handler`]

  definition.addExecutionHandler(handler)

  return definition
})

if (errors.length > 0) {
  console.error(`Invalid handled command definitions:\n\t- ${errors.join('\n\t- ')}`)
}
