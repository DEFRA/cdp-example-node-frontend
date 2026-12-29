import { basic } from './basic/index.js'
import { webIdentity } from './web-identity/index.js'

/**
 * Authentication examples. Each example is its own plugin under /auth/<example>, listed in ./navigation.js.
 */
export const auth = {
  plugin: {
    name: 'auth',
    async register(server) {
      server.route({
        method: 'GET',
        path: '/auth',
        handler(_request, h) {
          return h.redirect('/auth/basic')
        }
      })

      await server.register([basic, webIdentity])
    }
  }
}
