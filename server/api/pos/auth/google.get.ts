// Entry point the iPad opens in ASWebAuthenticationSession. Redirects into
// the central OAuth proxy with state=/pos so the callback takes the POS branch.
export default defineEventHandler((event) => {
  const proxy = useRuntimeConfig().public.oauthProxyUrl as string | undefined
  if (!proxy) {
    throw createError({ statusCode: 500, message: 'OAuth proxy not configured for this restaurant' })
  }
  const origin = getRequestURL(event).origin
  return sendRedirect(
    event,
    `${proxy}/google?origin=${encodeURIComponent(origin)}&state=${encodeURIComponent('/pos')}`
  )
})
