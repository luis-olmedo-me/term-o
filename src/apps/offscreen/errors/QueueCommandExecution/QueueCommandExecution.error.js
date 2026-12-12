export class QueueCommandExecutionError extends Error {
  constructor(error) {
    super(error instanceof Error ? error.message : String(error), { cause: error })
    this.name = 'QueueCommandExecutionError'
  }
}
