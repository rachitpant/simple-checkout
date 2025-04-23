import { defineEventHandler, readBody } from 'h3'

export default defineEventHandler(async (event) => {
  const { url } = await readBody(event)
  if (!url) {
    throw createError({
      statusCode: 400,
      statusMessage: 'No URL provided'
    })
  }

  const blob = hubBlob()
  const pathname = url.replace('/images/', '')
  await blob.delete(pathname)

  return { message: 'Image deleted successfully' }
})