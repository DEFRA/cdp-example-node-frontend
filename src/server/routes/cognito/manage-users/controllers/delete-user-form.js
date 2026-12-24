import { nameParams } from '../../common/user-validation.js'
import { userBreadcrumbs } from '../helpers/breadcrumbs.js'
import { getUser } from '#/server/routes/cognito/common/backend-client.js'
import Boom from '@hapi/boom'

const deleteUserFormController = {
  options: {
    validate: { params: nameParams }
  },
  handler: async (request, h) => {
    const user = await getUser(request.params.name)

    if (!user) {
      throw Boom.notFound(`User ${request.params.name} not found`)
    }

    return h.view('cognito/manage-users/views/delete-user', {
      pageTitle: `Delete ${user.name}`,
      heading: `Are you sure you want to delete ${user.name}?`,
      breadcrumbs: userBreadcrumbs(user.name, { text: 'Delete' }),
      action: `/cognito/manage-users/${encodeURIComponent(user.name)}/delete`,
      user
    })
  }
}

export { deleteUserFormController }
