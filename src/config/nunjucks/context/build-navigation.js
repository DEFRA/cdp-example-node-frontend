export function buildNavigation(request) {
  return [
    {
      text: 'Home',
      href: '/',
      current: request?.path === '/'
    },
    {
      text: 'File uploads',
      href: '/uploads',
      current:
        request?.path === '/uploads' ||
        (request?.path?.startsWith('/uploads/') ?? false)
    },
    {
      text: 'Authentication',
      href: '/auth',
      current:
        request?.path === '/auth' ||
        (request?.path?.startsWith('/auth/') ?? false)
    }
  ]
}
