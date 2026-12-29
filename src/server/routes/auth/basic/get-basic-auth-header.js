import { config } from '#/config/config.js'

export function getBasicAuthHeader() {
  const username = config.get('serviceName')
  const password = config.get('serviceAuthPassword')

  if (!password) {
    throw new Error('SERVICE_AUTH_PASSWORD is not set')
  }

  const credentials = Buffer.from(`${username}:${password}`).toString('base64')

  return `Basic ${credentials}`
}
