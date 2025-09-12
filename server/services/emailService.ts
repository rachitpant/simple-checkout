import { SESClient, SendEmailCommand, SendRawEmailCommand, SendTemplatedEmailCommand } from '@aws-sdk/client-ses'
import { FetchHttpHandler } from '@aws-sdk/fetch-http-handler'

interface EmailOptions {
  to: string | string[]
  subject: string
  html?: string
  text?: string
  from?: string
  fromName?: string
  replyTo?: string
  attachments?: Array<{
    filename: string
    content: Buffer | string
    contentType?: string
  }>
}

interface EmailServiceConfig {
  awsRegion: string
  awsAccessKeyId: string
  awsSecretAccessKey: string
  fromEmail: string
  fromName: string
}

class EmailService {
  private sesClient: SESClient
  private fromEmail: string
  private fromName: string

  constructor(config: EmailServiceConfig) {
    this.sesClient = new SESClient({
      region: config.awsRegion,
      credentials: {
        accessKeyId: config.awsAccessKeyId,
        secretAccessKey: config.awsSecretAccessKey,
      },
      // Use fetch-based HTTP handler for Cloudflare Workers compatibility
      requestHandler: new FetchHttpHandler(),
    })

    this.fromEmail = config.fromEmail
    this.fromName = config.fromName
  }

  /**
   * Send simple email (HTML + Text)
   */
  async sendEmail(options: EmailOptions): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      const toAddresses = Array.isArray(options.to) ? options.to : [options.to]
      const fromAddress = options.from || this.fromEmail
      const source = options.fromName
        ? `${options.fromName} <${fromAddress}>`
        : fromAddress

      const command = new SendEmailCommand({
        Source: source,
        Destination: {
          ToAddresses: toAddresses,
        },
        Message: {
          Subject: {
            Data: options.subject,
            Charset: 'UTF-8',
          },
          Body: {
            ...(options.html && {
              Html: {
                Data: options.html,
                Charset: 'UTF-8',
              },
            }),
            ...(options.text && {
              Text: {
                Data: options.text,
                Charset: 'UTF-8',
              },
            }),
          },
        },
        ...(options.replyTo && {
          ReplyToAddresses: [options.replyTo],
        }),
      })

      const result = await this.sesClient.send(command)

      return {
        success: true,
        messageId: result.MessageId,
      }
    } catch (error: any) {
      console.error('SES Error:', error)
      return {
        success: false,
        error: error.message || 'Failed to send email',
      }
    }
  }

  /**
   * Send email with attachments (requires raw email)
   */
  async sendRawEmail(options: EmailOptions): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      const rawEmail = this.buildRawEmail(options)

      const command = new SendRawEmailCommand({
        Source: options.from || this.fromEmail,
        Destinations: Array.isArray(options.to) ? options.to : [options.to],
        RawMessage: {
          Data: new TextEncoder().encode(rawEmail),
        },
      })

      const result = await this.sesClient.send(command)

      return {
        success: true,
        messageId: result.MessageId,
      }
    } catch (error: any) {
      console.error('SES Raw Email Error:', error)
      return {
        success: false,
        error: error.message || 'Failed to send raw email',
      }
    }
  }

  /**
   * Build raw email format (for attachments)
   */
  private buildRawEmail(options: EmailOptions): string {
    const boundary = `----=_Part_${Date.now()}_${Math.random().toString(36)}`
    const toAddresses = Array.isArray(options.to) ? options.to.join(', ') : options.to
    const fromAddress = options.fromName
      ? `${options.fromName} <${options.from || this.fromEmail}>`
      : (options.from || this.fromEmail)

    let rawEmail = `From: ${fromAddress}\r\n`
    rawEmail += `To: ${toAddresses}\r\n`
    rawEmail += `Subject: ${options.subject}\r\n`
    rawEmail += `MIME-Version: 1.0\r\n`
    rawEmail += `Content-Type: multipart/mixed; boundary="${boundary}"\r\n\r\n`

    // Email body
    rawEmail += `--${boundary}\r\n`
    rawEmail += `Content-Type: multipart/alternative; boundary="${boundary}_alt"\r\n\r\n`

    if (options.text) {
      rawEmail += `--${boundary}_alt\r\n`
      rawEmail += `Content-Type: text/plain; charset=UTF-8\r\n\r\n`
      rawEmail += `${options.text}\r\n\r\n`
    }

    if (options.html) {
      rawEmail += `--${boundary}_alt\r\n`
      rawEmail += `Content-Type: text/html; charset=UTF-8\r\n\r\n`
      rawEmail += `${options.html}\r\n\r\n`
    }

    rawEmail += `--${boundary}_alt--\r\n`

    // Attachments
    if (options.attachments && options.attachments.length > 0) {
      for (const attachment of options.attachments) {
        rawEmail += `--${boundary}\r\n`
        rawEmail += `Content-Type: ${attachment.contentType || 'application/octet-stream'}\r\n`
        rawEmail += `Content-Disposition: attachment; filename="${attachment.filename}"\r\n`
        rawEmail += `Content-Transfer-Encoding: base64\r\n\r\n`

        const content = Buffer.isBuffer(attachment.content)
          ? attachment.content.toString('base64')
          : Buffer.from(attachment.content).toString('base64')

        rawEmail += `${content}\r\n\r\n`
      }
    }

    rawEmail += `--${boundary}--\r\n`
    return rawEmail
  }

  /**
   * Send template-based email using SES templates
   */
  async sendTemplateEmail(templateName: string, templateData: any, to: string | string[]): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {

      const command = new SendTemplatedEmailCommand({
        Source: this.fromEmail,
        Destination: {
          ToAddresses: Array.isArray(to) ? to : [to],
        },
        Template: templateName,
        TemplateData: JSON.stringify(templateData),
      })

      const result = await this.sesClient.send(command)

      return {
        success: true,
        messageId: result.MessageId,
      }
    } catch (error: any) {
      console.error('SES Template Error:', error)
      return {
        success: false,
        error: error.message || 'Failed to send template email',
      }
    }
  }
}

// Export singleton instance
export const createEmailService = () => {
  const config = useRuntimeConfig()

  return new EmailService({
    awsRegion: config.awsRegion as string,
    awsAccessKeyId: config.awsAccessKeyId as string,
    awsSecretAccessKey: config.awsSecretAccessKey as string,
    fromEmail: config.fromEmail as string,
    fromName: config.fromName as string,
  })
}