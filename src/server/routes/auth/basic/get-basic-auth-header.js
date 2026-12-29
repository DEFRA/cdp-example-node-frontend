import { config } from '#/config/config.js'

export function getBasicAuthHeader() {
  const username = config.get('serviceName')
  const password = config.get('serviceAuthPassword') ?? ''
  const credentials = Buffer.from(`${username}:${password}`).toString('base64')

  return `Basic ${credentials}`
}
