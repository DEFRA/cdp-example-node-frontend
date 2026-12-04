import process from 'node:process'

import { startServer } from '#/server/common/helpers/start-server.js'
import { createLogger } from '#/server/common/helpers/logging/logger.js'

// CORE-4640: deliberately crash on start in infra-dev to test deploying after an undeploy. Do not merge.
if (process.env.ENVIRONMENT === 'infra-dev') {
  throw new Error('CORE-4640: deliberate startup failure')
}

await startServer()

process.on('unhandledRejection', (error) => {
  const logger = createLogger()
  logger.info('Unhandled rejection')
  logger.error(error)
  process.exitCode = 1
})
