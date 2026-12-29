import { callBackend } from '../common/call-backend.js'
import { callQuerySchema, withCredentials } from '../common/call-query.js'
import { getServiceToken } from './get-service-token.js'

const backendServiceName = 'cdp-example-node-backend'

async function buildHeaders() {
  const token = await getServiceToken(backendServiceName)

  return { Authorization: `Bearer ${token}` }
}

export const webIdentityController = {
  options: {
    validate: {
      query: callQuerySchema
    }
  },
  handler: async (request, h) => {
    const { call } = request.query
    const headers = call === withCredentials ? await buildHeaders() : {}

    return h.view('auth/web-identity/index', {
      pageTitle: 'AWS web identity',
      heading: 'AWS web identity',
      call,
      result: call && (await callBackend('/auth/web-identity', headers))
    })
  }
}
