import { normalizeGoogleUser } from '~~/server/utils/auth';

export default defineOAuthGoogleEventHandler({
  async onSuccess(event, { user }) {
    const normalizedUser = normalizeGoogleUser(user);
    await setUserSession(event, { user: normalizedUser })
    return sendRedirect(event, '/order')
  }
})
