import { load } from 'cheerio'

import { createServer } from '#/server/server.js'
import { statusCodes } from '#/server/common/constants/status-codes.js'

const backendUrl = 'http://localhost:3049/user-management/users'

const alice = {
  name: 'alice',
  email: 'alice@example.com',
  clientId: 'client-alice',
  createdAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-01T10:00:00.000Z'
}

/** Turns set-cookie headers into a cookie header, newer cookies replacing older ones of the same name */
function toCookieHeader(...setCookies) {
  const cookies = new Map(
    setCookies
      .flat()
      .filter(Boolean)
      .map((cookie) => cookie.split(';')[0].split(/=(.*)/s))
  )

  return [...cookies].map(([name, value]) => `${name}=${value}`).join('; ')
}

describe('#cognito', () => {
  let server

  beforeAll(async () => {
    server = await createServer()
    await server.initialize()
  })

  afterAll(async () => {
    await server.stop({ timeout: 0 })
  })

  /** GETs a page with a form, then posts it with the crumb and cookies, as a browser would */
  async function submitForm(formUrl, url, payload) {
    const form = await server.inject({ method: 'GET', url: formUrl })
    const crumb = load(form.result)('input[name="crumb"]').val()
    const cookie = form.headers['set-cookie']

    const response = await server.inject({
      method: 'POST',
      url,
      headers: { cookie: toCookieHeader(cookie) },
      payload: { ...payload, crumb }
    })

    return { response, cookie }
  }

  test('Should open the first example from /cognito', async () => {
    const { headers, statusCode } = await server.inject({
      method: 'GET',
      url: '/cognito'
    })

    expect(statusCode).toBe(statusCodes.found)
    expect(headers.location).toBe('/cognito/create-user')
  })

  describe('Create user', () => {
    test('Should show the form, side navigation and User management tab', async () => {
      const { result, statusCode } = await server.inject({
        method: 'GET',
        url: '/cognito/create-user'
      })
      const $ = load(result)

      expect(statusCode).toBe(statusCodes.ok)
      expect($('input[name="name"]')).toHaveLength(1)
      expect($('input[name="email"]')).toHaveLength(1)
      expect($('[data-testid="app-side-navigation-item"]')).toHaveLength(2)
      expect($('.govuk-service-navigation__item--active').text().trim()).toBe(
        'User management'
      )
    })

    test('Should show the client credentials once the user is created', async () => {
      const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
        Response.json(
          {
            message: 'success',
            user: alice,
            credentials: { clientId: 'client-alice', clientSecret: 's3cret' }
          },
          { status: 201 }
        )
      )

      const { response } = await submitForm(
        '/cognito/create-user',
        '/cognito/create-user',
        { name: 'alice', email: 'alice@example.com' }
      )
      const $ = load(response.result)

      expect(response.statusCode).toBe(statusCodes.ok)
      expect(response.headers['cache-control']).toContain('no-store')
      expect($('[data-testid="app-client-id"]').text()).toBe('client-alice')
      expect($('[data-testid="app-client-secret"]').text()).toBe('s3cret')
      expect(fetchSpy).toHaveBeenCalledWith(
        backendUrl,
        expect.objectContaining({
          method: 'post',
          body: JSON.stringify({ name: 'alice', email: 'alice@example.com' })
        })
      )
    })

    test('Should show validation errors without calling the backend', async () => {
      const fetchSpy = vi.spyOn(globalThis, 'fetch')
      const { response, cookie } = await submitForm(
        '/cognito/create-user',
        '/cognito/create-user',
        { name: 'has spaces', email: 'not-an-email' }
      )

      expect(response.statusCode).toBe(statusCodes.found)
      expect(response.headers.location).toBe('/cognito/create-user')
      expect(fetchSpy).not.toHaveBeenCalled()

      const { result } = await server.inject({
        method: 'GET',
        url: '/cognito/create-user',
        headers: {
          cookie: toCookieHeader(cookie, response.headers['set-cookie'])
        }
      })
      const $ = load(result)

      expect($('.govuk-error-summary__list li')).toHaveLength(2)
      expect($('#name').val()).toBe('has spaces')
    })

    test('Should show an error when the name is taken', async () => {
      vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
        Response.json(
          { message: 'User alice already exists' },
          { status: statusCodes.conflict }
        )
      )

      const { response, cookie } = await submitForm(
        '/cognito/create-user',
        '/cognito/create-user',
        { name: 'alice', email: 'alice@example.com' }
      )

      expect(response.statusCode).toBe(statusCodes.found)

      const { result } = await server.inject({
        method: 'GET',
        url: '/cognito/create-user',
        headers: {
          cookie: toCookieHeader(cookie, response.headers['set-cookie'])
        }
      })

      expect(load(result)('#name-error').text()).toContain(
        'A user called alice already exists'
      )
    })
  })

  describe('Manage users', () => {
    test('Should list users', async () => {
      vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
        Response.json({ message: 'success', users: [alice] })
      )

      const { result, statusCode } = await server.inject({
        method: 'GET',
        url: '/cognito/manage-users'
      })
      const $ = load(result)

      expect(statusCode).toBe(statusCodes.ok)
      expect($('[data-testid="app-users"] tbody tr')).toHaveLength(1)
      expect(
        $('[data-testid="app-users"] a[href="/cognito/manage-users/alice"]')
      ).toHaveLength(1)
    })

    test('Should say when there are no users', async () => {
      vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
        Response.json({ message: 'success', users: [] })
      )

      const { result } = await server.inject({
        method: 'GET',
        url: '/cognito/manage-users'
      })

      expect(load(result)('[data-testid="app-no-users"]')).toHaveLength(1)
    })

    test('Should show a user and their client secrets', async () => {
      const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
        Response.json({
          message: 'success',
          user: {
            ...alice,
            clientSecrets: [
              { id: 'client-alice--1', created_at: '2026-12-01T10:00:00Z' }
            ]
          }
        })
      )

      const { result, statusCode } = await server.inject({
        method: 'GET',
        url: '/cognito/manage-users/alice'
      })
      const $ = load(result)

      expect(statusCode).toBe(statusCodes.ok)
      expect(fetchSpy).toHaveBeenCalledWith(
        `${backendUrl}/alice`,
        expect.anything()
      )
      expect($('[data-testid="app-user"]').text()).toContain(
        'alice@example.com'
      )
      expect($('[data-testid="app-client-secrets"] tbody tr')).toHaveLength(1)
    })

    test('Should 404 when the backend has no such user', async () => {
      vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
        Response.json({ message: 'Not Found' }, { status: 404 })
      )

      const { statusCode } = await server.inject({
        method: 'GET',
        url: '/cognito/manage-users/bob'
      })

      expect(statusCode).toBe(statusCodes.notFound)
    })

    test('Should reject a name the backend would not accept', async () => {
      const { statusCode } = await server.inject({
        method: 'GET',
        url: '/cognito/manage-users/has%20spaces'
      })

      expect(statusCode).toBe(statusCodes.badRequest)
    })

    test('Should delete a user and say so on the list', async () => {
      const userResponse = Response.json({
        message: 'success',
        user: { ...alice, clientSecrets: [] }
      })
      const fetchSpy = vi
        .spyOn(globalThis, 'fetch')
        .mockResolvedValueOnce(userResponse)
        .mockResolvedValueOnce(new Response(null, { status: 204 }))

      const { response, cookie } = await submitForm(
        '/cognito/manage-users/alice/delete',
        '/cognito/manage-users/alice/delete',
        {}
      )

      expect(response.statusCode).toBe(statusCodes.found)
      expect(response.headers.location).toBe('/cognito/manage-users')
      expect(fetchSpy).toHaveBeenLastCalledWith(
        `${backendUrl}/alice`,
        expect.objectContaining({ method: 'delete' })
      )

      fetchSpy.mockResolvedValueOnce(
        Response.json({ message: 'success', users: [] })
      )
      const { result } = await server.inject({
        method: 'GET',
        url: '/cognito/manage-users',
        headers: {
          cookie: toCookieHeader(cookie, response.headers['set-cookie'])
        }
      })

      expect(load(result)('.govuk-notification-banner').text()).toContain(
        'User alice deleted'
      )
    })
  })
})
