// OAuth Proxy token decryption utility
// Must match the encryption in ecommerce-oauth-proxy

export interface OAuthProxyUserData {
  provider: 'google' | 'facebook'
  providerId: string
  email: string
  emailVerified: boolean
  name: string
  firstName?: string
  lastName?: string
  avatarUrl?: string
  expiresAt: number
}

interface EncryptedToken {
  iv: string
  data: string
}

/**
 * Derives an encryption key from the base64-encoded secret
 */
async function getKey(encryptionKey: string): Promise<CryptoKey> {
  const keyData = Uint8Array.from(atob(encryptionKey), c => c.charCodeAt(0))
  return crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'AES-GCM' },
    false,
    ['decrypt']
  )
}

/**
 * Decrypts a token from the OAuth proxy back into user data
 */
export async function decryptOAuthProxyToken(
  token: string,
  encryptionKey: string
): Promise<OAuthProxyUserData | null> {
  try {
    // Restore base64 padding and characters
    let base64 = token.replace(/-/g, '+').replace(/_/g, '/')
    while (base64.length % 4) base64 += '='

    const encryptedToken: EncryptedToken = JSON.parse(atob(base64))
    const key = await getKey(encryptionKey)

    const iv = Uint8Array.from(atob(encryptedToken.iv), c => c.charCodeAt(0))
    const data = Uint8Array.from(atob(encryptedToken.data), c => c.charCodeAt(0))

    const decrypted = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      data
    )

    const decoder = new TextDecoder()
    return JSON.parse(decoder.decode(decrypted)) as OAuthProxyUserData
  }
  catch {
    return null
  }
}
