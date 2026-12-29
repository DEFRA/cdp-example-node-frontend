import joi from 'joi'

export const withCredentials = 'with-credentials'
const withoutCredentials = 'without-credentials'

export const callQuerySchema = joi.object({
  call: joi.string().valid(withCredentials, withoutCredentials)
})
