import { createUser } from './create-user/index.js'
import { manageUsers } from './manage-users/index.js'

/**
 * Cognito user management examples, using the cdp-example-node-backend user management API. Each user is linked to
 * a Cognito user pool client. The side navigation is the index (see ./navigation.js), so /cognito opens the first
 * example.
 */
const cognito = {
  plugin: {
    name: 'cognito',
    async register(server) {
      server.route({
        method: 'GET',
        path: '/cognito',
        handler(_request, h) {
          return h.redirect('/cognito/create-user')
        }
      })

      await server.register([createUser, manageUsers])
    }
  }
}

export { cognito }
