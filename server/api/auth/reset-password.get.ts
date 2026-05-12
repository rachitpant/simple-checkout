import { eq } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { teamInvitations } from '~~/server/database/schema'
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

    // Check if this is an invite token (exists in team_invitations)
    const db = useDB()
    const invite = await db.select().from(teamInvitations).where(eq(teamInvitations.token, token)).get()
    if (invite) {
      if (invite.cancelledAt) {
        throw createError({ statusCode: 400, statusMessage: 'This invitation has been cancelled.' })
      }
      if (invite.usedAt) {
        throw createError({ statusCode: 400, statusMessage: 'This invitation link has already been used.' })
      }
      // Mark as used
      await db.update(teamInvitations).set({ usedAt: new Date() }).where(eq(teamInvitations.id, invite.id))
    }

    // Redirect to the original URL with reset parameters
    const origin = getRequestURL(event).origin
    const redirectUrl = payload.redirectUrl || '/'
    const url = new URL(redirectUrl, origin)
    url.searchParams.set('action', 'resetPassword')
    url.searchParams.set('email', payload.email)
    url.searchParams.set('token', token)

    return sendRedirect(event, url.toString())
  }
  catch (error: any) {
    if (error?.statusCode) throw error

    console.error('Password reset verification error:', error)
    const baseUrl = getRequestURL(event).origin
    const errorUrl = new URL(baseUrl)
    errorUrl.searchParams.set('resetError', 'invalid')
    return sendRedirect(event, errorUrl.toString())
  }
})
