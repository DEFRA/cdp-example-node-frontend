import { config } from '#/config/config.js'
import { fetcher } from '#/server/common/helpers/fetch/fetcher.js'
import { statusCodes } from '#/server/common/constants/status-codes.js'

/**
 * Calls the cdp-example-node-backend user management API (src/routes/user-management). Each user there is a record
 * in the backend's Mongo `users` collection linked to a Cognito user pool client.
 *
 * These calls are not authenticated: a real service must authenticate its calls to the backend, as the backend
 * returns client secrets.
 */
const usersEndpoint = (name) => {
  const endpoint =
    config.get('cdpExampleNodeBackendUrl') + '/user-management/users'

  return name ? `${endpoint}/${encodeURIComponent(name)}` : endpoint
}

const hasStatusCode = (error, statusCode) =>
  error?.output?.statusCode === statusCode

/**
 * @param {{ name: string, email: string }} user
 * @returns {Promise<{ user: object, credentials: { clientId: string, clientSecret: string } } | null>} null if a user
 *   with that name already exists
 */
async function createUser({ name, email }) {
  try {
    const { json } = await fetcher(usersEndpoint(), {
      method: 'post',
      body: JSON.stringify({ name, email })
    })

    return { user: json.user, credentials: json.credentials }
  } catch (error) {
    if (hasStatusCode(error, statusCodes.conflict)) {
      return null
    }

    throw error
  }
}

async function listUsers() {
  const { json } = await fetcher(usersEndpoint())

  return json?.users ?? []
}

/**
 * @param {string} name
 * @returns {Promise<object | null>} the user, with the metadata of its Cognito client secrets, or null if not found
 */
async function getUser(name) {
  try {
    const { json } = await fetcher(usersEndpoint(name))

    return json?.user ?? null
  } catch (error) {
    if (hasStatusCode(error, statusCodes.notFound)) {
      return null
    }

    throw error
  }
}

/**
 * Deletes the user and their Cognito client
 * @param {string} name
 */
async function deleteUser(name) {
  await fetcher(usersEndpoint(name), { method: 'delete' })
}

export { createUser, listUsers, getUser, deleteUser }
