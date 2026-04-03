import type { H3Event } from 'h3'

// Cloudflare Service Binding type
interface ServiceBinding {
  fetch(request: Request): Promise<Response>
}

interface EmailWorkerResponse {
  success: boolean
  message?: string
  error?: string
  details?: string
}

interface VerificationEmailData {
  to: string
  customerName: string
  verificationUrl: string
  fromName?: string
}

interface WelcomeEmailData {
  to: string
  customerName: string
  fromName?: string
}

interface PasswordResetEmailData {
  to: string
  customerName: string
  resetUrl: string
  fromName?: string
}

interface OrderItem {
  name: string
  size?: string
  quantity: number
  price: number
  lineTotal: string
}

interface OrderConfirmationEmailData {
  to: string
  customerName: string
  orderId?: string
  items: OrderItem[]
  totalAmount: string
  fromName?: string
}

/**
 * Get the EMAIL_WORKER binding from Cloudflare context if available
 */
function getEmailWorkerBinding(event: H3Event): ServiceBinding | null {
  try {
    const cloudflare = (event.context as any).cloudflare
    return cloudflare?.env?.EMAIL_WORKER || null
  }
  catch {
    return null
  }
}

/**
 * Send email via Service Binding (when deployed to Cloudflare)
 */
async function sendViaServiceBinding(
  binding: ServiceBinding,
  endpoint: string,
  data: object,
  event: H3Event
): Promise<EmailWorkerResponse> {
  // Get email secret from Cloudflare environment
  // @ts-ignore
  const emailSecret = event.context.cloudflare?.env?.NUXT_EMAIL_WORKER_SECRET

  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  }

  // Add Authorization header if available (backup in case CF-Worker header isn't set)
  if (emailSecret) {
    headers['Authorization'] = `Bearer ${emailSecret}`
  }

  const response = await binding.fetch(
    new Request(`https://email${endpoint}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(data)
    })
  )

  return response.json() as Promise<EmailWorkerResponse>
}

/**
 * Send email via HTTP (for local development or external access)
 */
async function sendViaHttp(
  endpoint: string,
  data: object
): Promise<EmailWorkerResponse> {
  const config = useRuntimeConfig()
  const workerUrl = config.emailWorkerUrl as string
  const emailSecret = config.emailWorkerSecret as string

  console.log(`[EmailWorker] Config - URL: ${workerUrl ? 'set' : 'NOT SET'}, Secret: ${emailSecret ? 'set' : 'NOT SET'}`)

  if (!workerUrl || !emailSecret) {
    const missing = []
    if (!workerUrl) missing.push('NUXT_EMAIL_WORKER_URL')
    if (!emailSecret) missing.push('NUXT_EMAIL_WORKER_SECRET')
    throw new Error(`Email worker config missing: ${missing.join(', ')}`)
  }

  const url = `${workerUrl}${endpoint}`
  console.log(`[EmailWorker] Sending POST to: ${url}`)

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${emailSecret}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    })

    const responseText = await response.text()
    console.log(`[EmailWorker] Response status: ${response.status}, body: ${responseText}`)

    if (!response.ok) {
      return {
        success: false,
        error: `HTTP ${response.status}`,
        details: responseText
      }
    }

    return JSON.parse(responseText) as EmailWorkerResponse
  }
  catch (error) {
    console.error(`[EmailWorker] Fetch error:`, error)
    throw error
  }
}

/**
 * Send email using hybrid approach:
 * - Service Binding when deployed to Cloudflare
 * - HTTP with Bearer token for local development
 */
async function sendEmail(
  event: H3Event,
  endpoint: string,
  data: object
): Promise<EmailWorkerResponse> {
  const binding = getEmailWorkerBinding(event)

  if (binding) {
    console.log(`Sending email via Service Binding: ${endpoint}`)
    return sendViaServiceBinding(binding, endpoint, data, event)
  }

  console.log(`Sending email via HTTP: ${endpoint}`)
  return sendViaHttp(endpoint, data)
}

/**
 * Send verification email
 */
export async function sendVerificationEmail(
  event: H3Event,
  data: VerificationEmailData
): Promise<EmailWorkerResponse> {
  const config = useRuntimeConfig()
  return sendEmail(event, '/send/verification', {
    to: data.to,
    customerName: data.customerName,
    verificationUrl: data.verificationUrl,
    fromName: data.fromName || config.fromName
  })
}

/**
 * Send welcome email
 */
export async function sendWelcomeEmail(
  event: H3Event,
  data: WelcomeEmailData
): Promise<EmailWorkerResponse> {
  const config = useRuntimeConfig()
  return sendEmail(event, '/send/welcome', {
    to: data.to,
    customerName: data.customerName,
    fromName: data.fromName || config.fromName
  })
}

/**
 * Send password reset email
 */
export async function sendPasswordResetEmail(
  event: H3Event,
  data: PasswordResetEmailData
): Promise<EmailWorkerResponse> {
  const config = useRuntimeConfig()
  return sendEmail(event, '/send/password-reset', {
    to: data.to,
    customerName: data.customerName,
    resetUrl: data.resetUrl,
    fromName: data.fromName || config.fromName
  })
}

/**
 * Send order confirmation email
 */
export async function sendOrderConfirmationEmail(
  event: H3Event,
  data: OrderConfirmationEmailData
): Promise<EmailWorkerResponse> {
  const config = useRuntimeConfig()
  return sendEmail(event, '/send/order-confirmation', {
    to: data.to,
    customerName: data.customerName,
    orderId: data.orderId,
    items: data.items,
    totalAmount: data.totalAmount,
    fromName: data.fromName || config.fromName
  })
}
