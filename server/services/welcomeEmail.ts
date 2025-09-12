import { createEmailService } from '~~/server/services/emailService';

interface WelcomeEmailData {
  customerName: string
  customerEmail: string
}

/**
 * Send welcome email using SES template
 */
export const sendWelcomeEmail = async (data: WelcomeEmailData) => {
  try {
    // Import emailService dynamically (server-side only)
    const emailService = createEmailService()

    const templateData = {
      customerName: data.customerName
    }

    const result = await emailService.sendTemplateEmail(
      'welcome', // SES template name
      templateData,
      data.customerEmail
    )

    if (!result.success) {
      console.error('Failed to send welcome email:', result.error)
      throw new Error(result.error || 'Failed to send email')
    }

    console.log('Welcome email sent successfully:', result.messageId)
    return result

  } catch (error) {
    console.error('Error sending welcome email:', error)
    throw error
  }
}