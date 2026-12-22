/**
 * The Cognito user management examples, in the order they appear in the side navigation. Kept free of imports so the
 * Nunjucks context can use it without loading the example controllers.
 */
const cognitoExamples = [
  {
    text: 'Create user',
    href: '/cognito/create-user'
  },
  {
    text: 'Manage users',
    href: '/cognito/manage-users'
  }
]

/**
 * Side navigation items for pages under /cognito. `current` marks the example's own entry page, `active` any page
 * inside that example.
 */
function buildCognitoNavigation(request) {
  const path = request?.path ?? ''

  return cognitoExamples.map(({ text, href }) => ({
    text,
    href,
    current: path === href,
    active: path.startsWith(`${href}/`)
  }))
}

export { cognitoExamples, buildCognitoNavigation }
