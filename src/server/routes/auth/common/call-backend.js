import { config } from '#/config/config.js'

export async function callBackend(path, headers = {}) {
  const response = await fetch(
    `${config.get('cdpExampleNodeBackendUrl')}${path}`,
    { headers }
  )

  return {
    ok: response.ok,
    status: response.status,
    body: JSON.stringify(await response.json(), null, 2)
  }
}
