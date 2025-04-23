import { defineEventHandler, readBody } from 'h3'

export default defineEventHandler(async (event) => {
  const { url, caption } = await readBody(event)
  if (!url || caption === undefined) {
    throw createError({
      statusCode: 400,
      statusMessage: 'URL and caption are required'
    })
  }

  const blob = hubBlob()
  const pathname = url.replace('/images/', '')
  const { customMetadata } = await blob.head(pathname)

  const blobContent = await blob.get(pathname)
  if (blobContent === null) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Image not found'
    })
  }

  await blob.put(pathname, blobContent, {
    customMetadata: { ...customMetadata, caption }
  })

  return { message: 'Caption updated successfully' }
})