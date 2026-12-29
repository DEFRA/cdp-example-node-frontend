import { webIdentityController } from './controller.js'

export const webIdentity = {
  plugin: {
    name: 'auth-web-identity',
    register(server) {
      server.route({
        method: 'GET',
        path: '/auth/web-identity',
        ...webIdentityController
      })
    }
  }
}
