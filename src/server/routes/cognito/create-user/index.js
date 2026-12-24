import { provideFormContextValues } from '#/server/common/helpers/form/provide-form-context-values.js'
import { createUserFormController } from './controllers/create-user-form.js'
import { createUserController } from './controllers/create-user.js'

const createUser = {
  plugin: {
    name: 'cognito-create-user',
    register(server) {
      server.ext([
        {
          type: 'onPostHandler',
          method: provideFormContextValues(),
          options: {
            before: ['yar'],
            sandbox: 'plugin'
          }
        }
      ])

      server.route([
        {
          method: 'GET',
          path: '/cognito/create-user',
          ...createUserFormController
        },
        {
          method: 'POST',
          path: '/cognito/create-user',
          ...createUserController
        }
      ])
    }
  }
}

export { createUser }
