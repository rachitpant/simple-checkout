import type { H3Event } from 'h3'
import { sendWelcomeEmail as sendWelcomeEmailViaWorker } from '~~/server/services/emailWorkerService'

interface WelcomeEmailData {
  customerName: string
  customerEmail: string
}

/**
 * Send welcome email via Email Worker
 */
export const sendWelcomeEmail = async (event: H3Event, data: WelcomeEmailData) => {
  try {
    const result = await sendWelcomeEmailViaWorker(event, {
      to: data.customerEmail,
      customerName: data.customerName
    })

    if (!result.success) {
      console.error('Failed to send welcome email:', result.error)
      throw new Error(result.error || 'Failed to send email')
    }

    console.log('Welcome email sent successfully')
    return result
  }
  catch (error) {
    console.error('Error sending welcome email:', error)
    throw error
  }
}
