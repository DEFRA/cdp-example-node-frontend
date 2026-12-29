import { callBackend } from '../common/call-backend.js'
import { callQuerySchema, withCredentials } from '../common/call-query.js'
import { getBasicAuthHeader } from './get-basic-auth-header.js'

export const basicController = {
  options: {
    validate: {
      query: callQuerySchema
    }
  },
  handler: async (request, h) => {
    const { call } = request.query
    const headers =
      call === withCredentials ? { Authorization: getBasicAuthHeader() } : {}

    return h.view('auth/basic/index', {
      pageTitle: 'Basic auth',
      heading: 'Basic auth',
      call,
      result: call && (await callBackend('/auth/basic', headers))
    })
  }
}
