import { AwsClient } from "aws4fetch"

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

export class EmailService {
  private aws: AwsClient
  private fromEmail: string
  private fromName: string
  private region: string

  constructor(config: EmailServiceConfig) {
    this.aws = new AwsClient({
      accessKeyId: config.awsAccessKeyId,
      secretAccessKey: config.awsSecretAccessKey,
      service: "ses",
      region: config.awsRegion,
    })
    this.region = config.awsRegion
    this.fromEmail = config.fromEmail
    this.fromName = config.fromName
  }

  private endpoint() {
    return `https://email.${this.region}.amazonaws.com/`
  }

  /**
   * Send simple email (HTML + Text)
   */
  async sendEmail(options: EmailOptions) {
    try {
      const toAddresses = Array.isArray(options.to) ? options.to : [options.to]
      const fromAddress = options.from || this.fromEmail
      const source = options.fromName
        ? `${options.fromName} <${fromAddress}>`
        : fromAddress

      const body = new URLSearchParams({
        Action: "SendEmail",
        Source: source,
        "Destination.ToAddresses.member.1": toAddresses[0],
        "Message.Subject.Data": options.subject,
        "Message.Subject.Charset": "UTF-8",
        ...(options.html
          ? {
            "Message.Body.Html.Data": options.html,
            "Message.Body.Html.Charset": "UTF-8",
          }
          : {}),
        ...(options.text
          ? {
            "Message.Body.Text.Data": options.text,
            "Message.Body.Text.Charset": "UTF-8",
          }
          : {}),
        ...(options.replyTo ? { "ReplyToAddresses.member.1": options.replyTo } : {}),
        Version: "2010-12-01",
      })

      const resp = await this.aws.fetch(this.endpoint(), {
        method: "POST",
        body: body.toString(), // Convert URLSearchParams to string
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      })

      if (!resp.ok) {
        throw new Error(await resp.text())
      }

      const text = await resp.text()
      return { success: true, raw: text }
    } catch (err: any) {
      console.error("SES Error:", err)
      return { success: false, error: err.message }
    }
  }

  /**
   * Send template-based email
   */
  async sendTemplateEmail(templateName: string, templateData: any, to: string | string[]) {
    try {
      const toAddresses = Array.isArray(to) ? to : [to]
      const body = new URLSearchParams({
        Action: "SendTemplatedEmail",
        Source: this.fromEmail,
        "Destination.ToAddresses.member.1": toAddresses[0],
        Template: templateName,
        TemplateData: JSON.stringify(templateData),
        Version: "2010-12-01",
      })

      const resp = await this.aws.fetch(this.endpoint(), {
        method: "POST",
        body: body.toString(), // Convert URLSearchParams to string
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      })

      if (!resp.ok) {
        throw new Error(await resp.text())
      }

      const text = await resp.text()
      return { success: true, raw: text }
    } catch (err: any) {
      console.error("SES Template Error:", err)
      return { success: false, error: err.message }
    }
  }

  /**
   * Send raw email (with attachments)
   */
  async sendRawEmail(options: EmailOptions) {
    try {
      const rawEmail = this.buildRawEmail(options)

      const body = new URLSearchParams({
        Action: "SendRawEmail",
        "RawMessage.Data": btoa(rawEmail), // base64 encode
        Version: "2010-12-01",
      })

      const resp = await this.aws.fetch(this.endpoint(), {
        method: "POST",
        body: body.toString(), // Convert URLSearchParams to string
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      })

      if (!resp.ok) {
        throw new Error(await resp.text())
      }

      const text = await resp.text()
      return { success: true, raw: text }
    } catch (err: any) {
      console.error("SES Raw Error:", err)
      return { success: false, error: err.message }
    }
  }

  /**
   * Raw email builder (Worker-safe, no Buffer)
   */
  private buildRawEmail(options: EmailOptions): string {
    const boundary = `----=_Part_${Date.now()}_${Math.random().toString(36)}`
    const toAddresses = Array.isArray(options.to) ? options.to.join(", ") : options.to
    const fromAddress = options.fromName
      ? `${options.fromName} <${options.from || this.fromEmail}>`
      : options.from || this.fromEmail

    let raw = `From: ${fromAddress}\r\n`
    raw += `To: ${toAddresses}\r\n`
    raw += `Subject: ${options.subject}\r\n`
    raw += `MIME-Version: 1.0\r\n`
    raw += `Content-Type: multipart/mixed; boundary="${boundary}"\r\n\r\n`

    // Body
    raw += `--${boundary}\r\n`
    raw += `Content-Type: multipart/alternative; boundary="${boundary}_alt"\r\n\r\n`

    if (options.text) {
      raw += `--${boundary}_alt\r\n`
      raw += `Content-Type: text/plain; charset=UTF-8\r\n\r\n`
      raw += `${options.text}\r\n\r\n`
    }

    if (options.html) {
      raw += `--${boundary}_alt\r\n`
      raw += `Content-Type: text/html; charset=UTF-8\r\n\r\n`
      raw += `${options.html}\r\n\r\n`
    }

    raw += `--${boundary}_alt--\r\n`

    // Attachments
    if (options.attachments) {
      for (const att of options.attachments) {
        const base64 =
          typeof att.content === "string"
            ? btoa(att.content)
            : btoa(String.fromCharCode(...att.content))
        raw += `--${boundary}\r\n`
        raw += `Content-Type: ${att.contentType || "application/octet-stream"}\r\n`
        raw += `Content-Disposition: attachment; filename="${att.filename}"\r\n`
        raw += `Content-Transfer-Encoding: base64\r\n\r\n`
        raw += `${base64}\r\n\r\n`
      }
    }

    raw += `--${boundary}--\r\n`
    return raw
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