import { buildSideNavigation } from '#/config/nunjucks/context/build-side-navigation.js'

/**
 * The file upload examples, in the order they appear in the side navigation. Kept apart from the plugin so the
 * Nunjucks context can use it without loading the example controllers.
 */
const uploadExamples = [
  {
    text: 'Basic',
    href: '/uploads/basic'
  },
  {
    text: 'In a multistep form',
    href: '/uploads/multistep-form'
  },
  {
    text: 'Multiple files',
    href: '/uploads/multiple-files'
  },
  {
    text: 'Add another file',
    href: '/uploads/add-another'
  },
  {
    text: 'Async callbacks',
    href: '/uploads/async-callbacks'
  }
]

function buildUploadsNavigation(request) {
  return buildSideNavigation(uploadExamples, request)
}

export { uploadExamples, buildUploadsNavigation }
