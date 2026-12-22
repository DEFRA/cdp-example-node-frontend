import { sessionNames } from '#/server/common/constants/session-names.js'
import { deleteUser } from '../../common/backend-client.js'
import { nameParams } from '../../common/user-validation.js'

const deleteUserController = {
  options: {
    validate: { params: nameParams }
  },
  handler: async (request, h) => {
    const { name } = request.params

    await deleteUser(name)

    request.yar.flash(sessionNames.notifications, {
      text: `User ${name} deleted`,
      type: 'success'
    })

    return h.redirect('/cognito/manage-users')
  }
}

export { deleteUserController }
