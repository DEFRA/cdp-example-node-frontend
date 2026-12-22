import Joi from 'joi'

// Mirrors the backend's rules (cdp-example-node-backend src/routes/user-management/helpers.js). The name becomes the
// Cognito client name and is used in URLs.
const name = Joi.string()
  .trim()
  .pattern(/^[\w+=,.@-]+$/)
  .max(128)
  .required()

const userValidation = Joi.object({
  name: name.messages({
    'string.empty': 'Enter a name',
    'any.required': 'Enter a name',
    'string.pattern.base':
      'Name can only contain letters, numbers and the characters _ + = , . @ -',
    'string.max': 'Name must be 128 characters or fewer'
  }),
  email: Joi.string().trim().email().required().messages({
    'string.empty': 'Enter an email address',
    'any.required': 'Enter an email address',
    'string.email':
      'Enter an email address in the correct format, like name@example.com'
  })
}).unknown(true)

const nameParams = Joi.object({ name })

export { userValidation, nameParams }
