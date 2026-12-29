import { config } from '#/config/config.js'
import { getBasicAuthHeader } from './get-basic-auth-header.js'

describe('#getBasicAuthHeader', () => {
  const originalPassword = config.get('serviceAuthPassword')

  afterEach(() => {
    config.set('serviceAuthPassword', originalPassword)
  })

  test('Should encode the service name and password', () => {
    config.set('serviceAuthPassword', 'a-password')

    expect(getBasicAuthHeader()).toBe(
      `Basic ${btoa('cdp-example-node-frontend:a-password')}`
    )
  })

  test('Should name the missing setting when there is no password', () => {
    config.set('serviceAuthPassword', null)

    expect(() => getBasicAuthHeader()).toThrow(
      'SERVICE_AUTH_PASSWORD is not set'
    )
  })
})
