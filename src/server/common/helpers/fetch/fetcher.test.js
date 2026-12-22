import { fetcher } from './fetcher.js'

describe('#fetcher', () => {
  test('Should return the parsed json', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      Response.json({ message: 'success' })
    )

    const { json } = await fetcher('http://localhost/thing')

    expect(json).toEqual({ message: 'success' })
  })

  test('Should return null json for 204 No Content', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(null, { status: 204 })
    )

    const { json, response } = await fetcher('http://localhost/thing', {
      method: 'delete'
    })

    expect(json).toBeNull()
    expect(response.status).toBe(204)
  })

  test('Should throw a Boom error with the response status', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      Response.json({ message: 'Conflict' }, { status: 409 })
    )

    await expect(fetcher('http://localhost/thing')).rejects.toMatchObject({
      output: { statusCode: 409 }
    })
  })
})
