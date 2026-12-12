import processManager from '@src/libs/process-manager'

import { createHelpView } from '@src/helpers/command.helpers'
import { formatHistoryItem } from '@src/helpers/format.helpers'
import { spreadIf } from '@src/helpers/utils.helpers'

export const historyHandler = async command => {
  const P = name => command.props[name]

  if (P`list`) {
    const dateTimeFrom = P`from` ? new Date(P`from`).getTime() : 0
    const dateTimeTo = P`to` && new Date(P`to`).getTime()

    const history = await processManager.getTabsHistory({
      startTime: dateTimeFrom,
      maxResults: P`max-results`,
      byTitle: P`title`,
      byUrl: P`url`,
      ...spreadIf(P`to`, { endTime: dateTimeTo })
    })

    const logs = history.map(formatHistoryItem).reverse()

    command.log(...logs)
  }

  if (P`delete`) {
    const dateTimeFrom = new Date(P`from`).getTime()
    const dateTimeTo = new Date(P`to`).getTime()

    const history = await processManager.getTabsHistory({
      maxResults: 1000,
      startTime: dateTimeFrom,
      endTime: dateTimeTo
    })

    await processManager.deleteTabsHistory({
      startTime: dateTimeFrom,
      endTime: dateTimeTo
    })

    const logs = history.map(formatHistoryItem).reverse()

    command.log(...logs)
  }

  if (P`help`) createHelpView(command)
}
