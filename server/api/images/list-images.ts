import type { Image } from '../../../types';
export default eventHandler(async () => {
  const blob = hubBlob()
  const { blobs } = await blob.list({
    limit: 1000
  })

  const images: Image[] = blobs.map(blob => ({
    url: `images/${blob.pathname}`,
    caption: blob.customMetadata?.caption || ''
  }))

  return images
})