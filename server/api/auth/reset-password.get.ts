import { verifyEmailToken } from '~~/server/utils/emailVerification'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const token = query.token as string

  if (!token) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Token is required'
    })
  }

  try {
    // Verify the token
    const payload = await verifyEmailToken(token)
    
    if (!payload || payload.type !== 'forgot_password') {
      throw createError({
        statusCode: 400,
        statusMessage: 'Invalid or expired reset token'
      })
    }

    // Check if user is logged in and validate against token email
    const session = await getUserSession(event)
    if (session.user && session.user.email !== payload.email) {
      // User is logged in but trying to reset password for different email
      throw createError({
        statusCode: 403,
        statusMessage: 'Cannot reset password for a different user while logged in'
      })
    }

    // Redirect to the original URL with reset parameters
    const redirectUrl = payload.redirectUrl || '/'
    const url = new URL(redirectUrl)
    url.searchParams.set('action', 'resetPassword')
    url.searchParams.set('email', payload.email)
    url.searchParams.set('token', token)

    return sendRedirect(event, url.toString())
  } catch (error) {
    console.error('Password reset verification error:', error)
    
    // Redirect to home with error
    const baseUrl = getRequestURL(event).origin
    const errorUrl = new URL(baseUrl)
    errorUrl.searchParams.set('resetError', 'invalid')
    
    return sendRedirect(event, errorUrl.toString())
  }
})