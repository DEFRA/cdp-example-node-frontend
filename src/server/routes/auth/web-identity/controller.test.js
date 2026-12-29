import { load } from 'cheerio'

import { createServer } from '#/server/server.js'
import { stsClient } from '#/server/common/helpers/sts-client.js'
import { statusCodes } from '#/server/common/constants/status-codes.js'

describe('#webIdentityController', () => {
  let server

  beforeAll(async () => {
    server = await createServer()
    await server.initialize()
  })

  afterAll(async () => {
    await server.stop({ timeout: 0 })
  })

  beforeEach(() => {
    vi.spyOn(stsClient, 'send').mockResolvedValue({
      WebIdentityToken: 'signed-token'
    })
  })

  const getPage = async (url) => {
    const { result, statusCode } = await server.inject({ method: 'GET', url })
    return { $: load(result), statusCode }
  }

  test('Should not call the backend until asked to', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    const { $, statusCode } = await getPage('/auth/web-identity')

    expect(statusCode).toBe(statusCodes.ok)
    expect(fetchSpy).not.toHaveBeenCalled()
    expect($('[data-testid="app-call-status"]')).toHaveLength(0)
  })

  test('Should call the backend with a token meant for it', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(Response.json({ message: 'success' }))
    const { $ } = await getPage('/auth/web-identity?call=with-credentials')

    expect(stsClient.send.mock.calls[0][0].input.Audience).toEqual([
      'cdp-example-node-backend'
    ])
    expect(fetchSpy).toHaveBeenCalledWith(
      'http://localhost:3049/auth/web-identity',
      { headers: { Authorization: 'Bearer signed-token' } }
    )
    expect($('[data-testid="app-call-status"]').text().trim()).toBe(
      '200 Accepted'
    )
  })

  test('Should show the rejection when called without a token', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      Response.json({ message: 'Missing bearer token' }, { status: 401 })
    )
    const { $ } = await getPage('/auth/web-identity?call=without-credentials')

    expect(stsClient.send).not.toHaveBeenCalled()
    expect($('[data-testid="app-call-status"]').text().trim()).toBe(
      '401 Rejected'
    )
    expect($('[data-testid="app-call-body"]').text()).toContain(
      'Missing bearer token'
    )
  })
})
