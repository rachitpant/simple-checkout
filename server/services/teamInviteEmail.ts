import type { H3Event } from 'h3'
import { sendViaTemplate } from '~~/server/services/emailWorkerService'

interface TeamInviteEmailData {
  to: string
  inviteeName: string
  restaurantName: string
  role: string
  resetUrl: string
  googleSignInUrl?: string
}

interface TeamInviteExistingUserEmailData {
  to: string
  inviteeName: string
  restaurantName: string
  role: string
  loginUrl: string
}

export async function sendTeamInviteEmail(event: H3Event, data: TeamInviteEmailData) {
  const result = await sendViaTemplate(event, {
    to: data.to,
    templateName: 'restaurant-team-invite',
    templateData: {
      inviteeName: data.inviteeName,
      restaurantName: data.restaurantName,
      role: data.role,
      acceptUrl: data.resetUrl,
      googleSignInUrl: data.googleSignInUrl || ''
    },
    fromName: data.restaurantName
  })

  if (!result.success) {
    console.error('Failed to send team invite email:', result.error)
    throw new Error(result.error || 'Failed to send invite email')
  }

  return result
}

export async function sendTeamInviteExistingUserEmail(event: H3Event, data: TeamInviteExistingUserEmailData) {
  const result = await sendViaTemplate(event, {
    to: data.to,
    templateName: 'restaurant-team-invite-existing-user',
    templateData: {
      inviteeName: data.inviteeName,
      restaurantName: data.restaurantName,
      role: data.role,
      loginUrl: data.loginUrl
    },
    fromName: data.restaurantName
  })

  if (!result.success) {
    console.error('Failed to send existing user team invite email:', result.error)
    throw new Error(result.error || 'Failed to send invite email')
  }

  return result
}
