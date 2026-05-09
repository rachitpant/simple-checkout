import type { H3Event } from 'h3'
import { sendVerificationEmail } from '~~/server/services/emailWorkerService'

interface VerifyUserEmailData {
  customerName: string
  customerEmail: string
  verificationUrl: string
  fromName?: string
}

/**
 * Send email verification email via Email Worker
 */
export const sendVerifyUserEmail = async (event: H3Event, data: VerifyUserEmailData) => {
  try {
    const result = await sendVerificationEmail(event, {
      to: data.customerEmail,
      customerName: data.customerName,
      verificationUrl: data.verificationUrl,
      fromName: data.fromName
    })

    if (!result.success) {
      console.error('Failed to send verification email:', result.error)
      throw new Error(result.error || 'Failed to send email')
    }

    console.log('Verification email sent successfully')
    return result
  }
  catch (error) {
    console.error('Error sending verification email:', error)
    throw error
  }
}
