import { listUsersController } from './controllers/list.js'
import { userController } from './controllers/user.js'
import { deleteUserFormController } from './controllers/delete-user-form.js'
import { deleteUserController } from './controllers/delete-user.js'

const manageUsers = {
  plugin: {
    name: 'cognito-manage-users',
    register(server) {
      server.route([
        {
          method: 'GET',
          path: '/cognito/manage-users',
          ...listUsersController
        },
        {
          method: 'GET',
          path: '/cognito/manage-users/{name}',
          ...userController
        },
        {
          method: 'GET',
          path: '/cognito/manage-users/{name}/delete',
          ...deleteUserFormController
        },
        {
          method: 'POST',
          path: '/cognito/manage-users/{name}/delete',
          ...deleteUserController
        }
      ])
    }
  }
}

export { manageUsers }
