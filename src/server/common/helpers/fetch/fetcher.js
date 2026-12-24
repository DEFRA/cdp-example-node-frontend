import Boom from '@hapi/boom'

import { createLogger } from '../logging/logger.js'
import { statusCodes } from '../../constants/status-codes.js'
import { throwHttpError } from './throw-http-error.js'

/**
 *
 * @param url
 * @param options
 * @returns {Promise<{response: ({ok}|*), json: *}>}
 */
async function fetcher(url, options = {}) {
  const logger = createLogger()
  const response = await fetch(url, {
    ...options,
    method: options?.method || 'get',
    headers: {
      ...(options?.headers && options?.headers),
      'Content-Type': 'application/json'
    }
  })

  // No body to parse, e.g. a successful DELETE
  if (response.status === statusCodes.noContent) {
    return { json: null, response }
  }

  try {
    const json = await response.json()

    // status 200-299
    if (response.ok) {
      return { json, response }
    }

    throwHttpError(json, response)
  } catch (error) {
    logger.error(error)

    throw Boom.boomify(new Error(error.message), {
      statusCode: error?.output?.statusCode ?? 500
    })
  }
}

export { fetcher }
