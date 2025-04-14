import { normalizeFacebookUser } from '~~/server/utils/auth';

export default defineOAuthFacebookEventHandler({
  config: {
    fields: ['id', 'name', 'email', 'picture']
  },
  async onSuccess(event, { user }) {
    const normalizedUser = normalizeFacebookUser(user);
    await setUserSession(event, { user: normalizedUser })
    return sendRedirect(event, '/order')
  }
})
