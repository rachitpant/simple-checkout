import { defineEventHandler, readBody } from 'h3'
import { requireAdminSession } from '~~/server/utils/auth';

export default defineEventHandler(async (event) => {
  await requireAdminSession(event);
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