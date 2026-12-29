import { load } from 'cheerio'

import { createServer } from '#/server/server.js'
import { statusCodes } from '#/server/common/constants/status-codes.js'

describe('#basicController', () => {
  let server

  beforeAll(async () => {
    server = await createServer()
    await server.initialize()
  })

  afterAll(async () => {
    await server.stop({ timeout: 0 })
  })

  const getPage = async (url) => {
    const { result, statusCode } = await server.inject({ method: 'GET', url })
    return { $: load(result), statusCode }
  }

  test('Should open the first example from /auth', async () => {
    const { headers } = await server.inject({ method: 'GET', url: '/auth' })

    expect(headers.location).toBe('/auth/basic')
  })

  test('Should list both examples and not call the backend until asked to', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    const { $, statusCode } = await getPage('/auth/basic')

    expect(statusCode).toBe(statusCodes.ok)
    expect(fetchSpy).not.toHaveBeenCalled()
    expect($('[data-testid="app-side-navigation-item"]')).toHaveLength(2)
    expect($('[data-testid="app-call-status"]')).toHaveLength(0)
  })

  test('Should call the backend with the shared password', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(Response.json({ message: 'success' }))
    const { $ } = await getPage('/auth/basic?call=with-credentials')
    const [url, { headers }] = fetchSpy.mock.calls[0]

    expect(url).toBe('http://localhost:3049/auth/basic')
    expect(
      Buffer.from(
        headers.Authorization.replace('Basic ', ''),
        'base64'
      ).toString()
    ).toBe('cdp-example-node-frontend:local-only-password')
    expect($('[data-testid="app-call-status"]').text().trim()).toBe(
      '200 Accepted'
    )
  })

  test('Should show the rejection when called without a password', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        Response.json({ message: 'Missing authentication' }, { status: 401 })
      )
    const { $ } = await getPage('/auth/basic?call=without-credentials')

    expect(fetchSpy.mock.calls[0][1].headers).toEqual({})
    expect($('[data-testid="app-call-status"]').text().trim()).toBe(
      '401 Rejected'
    )
  })

  test('Should not call other backend errors a rejection', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      Response.json({ message: 'Not Found' }, { status: 404 })
    )
    const { $ } = await getPage('/auth/basic?call=with-credentials')

    expect($('[data-testid="app-call-status"]').text().trim()).toBe('404 Error')
  })
})
