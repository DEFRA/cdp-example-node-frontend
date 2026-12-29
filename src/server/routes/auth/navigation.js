import { buildSideNavigation } from '#/config/nunjucks/context/build-side-navigation.js'

export const authExamples = [
  {
    text: 'Basic auth',
    href: '/auth/basic'
  },
  {
    text: 'AWS web identity',
    href: '/auth/web-identity'
  }
]

export function buildAuthNavigation(request) {
  return buildSideNavigation(authExamples, request)
}
