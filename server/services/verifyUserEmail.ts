import { createEmailService } from '~~/server/services/emailService';

interface VerifyUserEmailData {
  customerName: string
  customerEmail: string
  verificationUrl: string
}

/**
 * Send email verification email using SES template
 */
export const sendVerifyUserEmail = async (data: VerifyUserEmailData) => {
  try {
    // Import emailService dynamically (server-side only)
    const emailService = createEmailService()

    const templateData = {
      customerName: data.customerName,
      verificationUrl: data.verificationUrl
    }

    const result = await emailService.sendTemplateEmail(
      'email-verification', // SES template name
      templateData,
      data.customerEmail
    )

    if (!result.success) {
      console.error('Failed to send verification email:', result.error)
      throw new Error(result.error || 'Failed to send email')
    }

    console.log('Verification email sent successfully:', result.messageId)
    return result

  } catch (error) {
    console.error('Error sending verification email:', error)
    throw error
  }
}