import { join } from 'path'

interface ForgotPasswordEmailData {
  customerName: string
  customerEmail: string
  resetUrl: string
}

/**
 * Send password reset email using SES template
 */
export async function sendForgotPasswordEmail(data: ForgotPasswordEmailData) {
  try {
    // Import emailService dynamically (server-side only)
    const { emailService } = await import('./emailService')

    const templateData = {
      customerName: data.customerName,
      resetUrl: data.resetUrl
    }

    const result = await emailService.sendTemplateEmail(
      'reset-password', // SES template name
      templateData,
      data.customerEmail
    )

    if (!result.success) {
      console.error('Failed to send password reset email:', result.error)
      throw new Error(result.error || 'Failed to send password reset email')
    }

    console.log('Password reset email sent successfully:', result.messageId)
    return result

  } catch (error) {
    console.error('Error sending password reset email:', error)
    throw error
  }
}