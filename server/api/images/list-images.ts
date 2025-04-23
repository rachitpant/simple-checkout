import type { Image } from '~~/types';
import { getQuery } from 'h3'

export default eventHandler(async (event) => {
  const query = getQuery(event)
  const prefix = query.prefix as string || ''

  const blob = hubBlob()
  const { blobs } = await blob.list({
    limit: 1000,
    prefix: prefix
  })

  const images: Image[] = blobs.map(blob => ({
    url: `/images/${blob.pathname}`,
    caption: blob.customMetadata?.caption || ''
  }))

  return images
})