import type { H3Event } from 'h3'
import jwt from '@tsndr/cloudflare-worker-jwt'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'
const VERIFICATION_TOKEN_EXPIRY = 24 * 60 * 60 // 24 hours in seconds
const PASSWORD_RESET_TOKEN_EXPIRY = 15 * 60 // 15 minutes

interface VerificationTokenPayload {
  email: string
  newEmail?: string
  type: 'email_verification' | 'forgot_password' | 'email_change'
  verificationType?: 'local' | 'oauth'
  redirectUrl?: string
  exp: number
  iat: number
}

// Extend the standard JWT payload to include our custom fields
interface DecodedJWT {
  payload: VerificationTokenPayload & {
    iss?: string
    sub?: string
    aud?: string | string[]
    nbf?: number
    jti?: string
  }
}

export const generateVerificationToken = async (email: string, verificationType: 'local' | 'oauth' = 'local', redirectUrl?: string): Promise<string> => {
  const now = Math.floor(Date.now() / 1000)
  const payload: VerificationTokenPayload = {
    email: email.toLowerCase(),
    type: 'email_verification',
    verificationType,
    redirectUrl,
    iat: now,
    exp: now + VERIFICATION_TOKEN_EXPIRY
  }

  return await jwt.sign(payload, JWT_SECRET)
}

export const generatePasswordResetToken = async (email: string, redirectUrl?: string): Promise<string> => {
  const now = Math.floor(Date.now() / 1000)
  const payload: VerificationTokenPayload = {
    email: email.toLowerCase(),
    type: 'forgot_password',
    redirectUrl,
    iat: now,
    exp: now + PASSWORD_RESET_TOKEN_EXPIRY
  }

  return await jwt.sign(payload, JWT_SECRET)
}

export const INVITE_TOKEN_EXPIRY = 72 * 60 * 60 // 72 hours

export const generateInviteToken = async (email: string, redirectUrl: string): Promise<string> => {
  const now = Math.floor(Date.now() / 1000)
  const payload: VerificationTokenPayload = {
    email: email.toLowerCase(),
    type: 'forgot_password', // reuse same type so reset-password.get.ts handles it
    redirectUrl,
    iat: now,
    exp: now + INVITE_TOKEN_EXPIRY
  }
  return await jwt.sign(payload, JWT_SECRET)
}

export const generateEmailChangeToken = async (currentEmail: string, newEmail: string): Promise<string> => {
  const now = Math.floor(Date.now() / 1000)
  const payload: VerificationTokenPayload = {
    email: currentEmail.toLowerCase(),
    newEmail: newEmail.toLowerCase(),
    type: 'email_change',
    iat: now,
    exp: now + VERIFICATION_TOKEN_EXPIRY
  }

  return await jwt.sign(payload, JWT_SECRET)
}

export const verifyEmailToken = async (token: string): Promise<VerificationTokenPayload | null> => {
  try {
    const isValid = await jwt.verify(token, JWT_SECRET)

    if (!isValid) {
      return null
    }

    const decoded = jwt.decode(token) as DecodedJWT

    if (!decoded.payload || !['email_verification', 'forgot_password', 'email_change'].includes(decoded.payload.type)) {
      return null
    }

    return decoded.payload
  }
  catch (error) {
    console.error('Token verification failed:', error)
    return null
  }
}

export const generateVerificationUrl = (baseUrl: string, token: string): string => {
  return `${baseUrl}/api/auth/verify-email?token=${encodeURIComponent(token)}`
}

export const generatePasswordResetUrl = (baseUrl: string, token: string): string => {
  return `${baseUrl}/api/auth/reset-password?token=${encodeURIComponent(token)}`
}

export function buildInviteUrls(event: H3Event, email: string): { baseUrl: string, googleSignInUrl: string | undefined } {
  const baseUrl = getHeader(event, 'origin') || process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  const oauthProxyUrl = useRuntimeConfig().public.oauthProxyUrl as string | undefined
  const googleSignInUrl = email.endsWith('@gmail.com') && oauthProxyUrl
    ? `${oauthProxyUrl}/google?origin=${encodeURIComponent(baseUrl)}&state=${encodeURIComponent('/')}`
    : undefined
  return { baseUrl, googleSignInUrl }
}
