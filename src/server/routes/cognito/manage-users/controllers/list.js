import { sessionNames } from '#/server/common/constants/session-names.js'
import { listUsers } from '../../common/backend-client.js'

const listUsersController = {
  handler: async (request, h) => {
    const users = await listUsers()
    const notification = request.yar.flash(sessionNames.notifications)?.at(0)

    return h.view('cognito/manage-users/views/list', {
      pageTitle: 'Manage users',
      heading: 'Manage users',
      users,
      notification
    })
  }
}

export { listUsersController }
