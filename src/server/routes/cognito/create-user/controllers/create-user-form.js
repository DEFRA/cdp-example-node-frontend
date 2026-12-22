const createUserFormController = {
  handler: (_request, h) =>
    h.view('cognito/create-user/views/create-user-form', {
      pageTitle: 'Create user',
      heading: 'Create user',
      action: '/cognito/create-user'
    })
}

export { createUserFormController }
