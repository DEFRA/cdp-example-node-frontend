const manageUsersBreadcrumb = {
  text: 'Manage users',
  href: '/cognito/manage-users'
}

function userBreadcrumbs(name, ...rest) {
  return [
    { text: 'User management', href: '/cognito' },
    manageUsersBreadcrumb,
    rest.length
      ? {
          text: name,
          href: `/cognito/manage-users/${encodeURIComponent(name)}`
        }
      : { text: name },
    ...rest
  ]
}

export { userBreadcrumbs }
