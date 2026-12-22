import { buildErrorDetails } from '#/server/common/helpers/build-error-details.js'
import { sessionNames } from '#/server/common/constants/session-names.js'
import { createUser } from '../../common/backend-client.js'
import { userValidation } from '../../common/user-validation.js'

function redirectWithErrors(request, h, formValues, formErrors) {
  request.yar.flash(sessionNames.validationFailure, { formValues, formErrors })

  return h.redirect('/cognito/create-user')
}

const createUserController = {
  handler: async (request, h) => {
    const payload = request.payload ?? {}
    const formValues = { name: payload.name, email: payload.email }

    const { error, value } = userValidation.validate(payload, {
      abortEarly: false
    })

    if (error) {
      return redirectWithErrors(
        request,
        h,
        formValues,
        buildErrorDetails(error.details)
      )
    }

    const created = await createUser({ name: value.name, email: value.email })

    if (!created) {
      return redirectWithErrors(request, h, formValues, {
        name: { message: `A user called ${value.name} already exists` }
      })
    }

    // Render the credentials straight away rather than redirecting: the client secret is only available now, so it
    // is never put in the session, and the page must not be cached.
    return h
      .view('cognito/create-user/views/created', {
        pageTitle: 'User created',
        heading: 'User created',
        user: created.user,
        credentials: created.credentials
      })
      .header('cache-control', 'no-store')
  }
}

export { createUserController }
