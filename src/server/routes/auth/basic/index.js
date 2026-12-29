import { basicController } from './controller.js'

export const basic = {
  plugin: {
    name: 'auth-basic',
    register(server) {
      server.route({
        method: 'GET',
        path: '/auth/basic',
        ...basicController
      })
    }
  }
}
