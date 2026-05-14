import type { H3Event } from 'h3'
import { sendPasswordResetEmail } from '~~/server/services/emailWorkerService'

interface ForgotPasswordEmailData {
  customerName: string
  customerEmail: string
  resetUrl: string
  fromName?: string
}

/**
 * Send password reset email via Email Worker
 */
export async function sendForgotPasswordEmail(event: H3Event, data: ForgotPasswordEmailData) {
  try {
    const result = await sendPasswordResetEmail(event, {
      to: data.customerEmail,
      customerName: data.customerName,
      resetUrl: data.resetUrl,
      fromName: data.fromName
    })

    if (!result.success) {
      console.error('Failed to send password reset email:', result.error)
      throw new Error(result.error || 'Failed to send password reset email')
    }

    console.log('Password reset email sent successfully')
    return result
  }
  catch (error) {
    console.error('Error sending password reset email:', error)
    throw error
  }
}
