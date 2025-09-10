import { getRequestHeaders } from 'h3'
import { requireAdminSession } from '~~/server/utils/auth';

function getPrefixFromReferer(referer: string): string {
  const pathParts = referer.split('/')
  return pathParts[pathParts.length - 1] || ''
}

export default eventHandler(async (event) => {
  await requireAdminSession(event);
  const headers = getRequestHeaders(event)
  const referer = headers.referer || ''
  
  const prefix = getPrefixFromReferer(referer)

  return hubBlob().handleUpload(event, {
    formKey: 'files', // read file or files from the `formKey` field of request body (body should be a `FormData` object)
    multiple: true, // when `true`, the `formKey` field will be an array of `Blob` objects
    ensure: {
      types: ['image/jpeg', 'image/png'], // allowed types of the file
    },
    put: {
      addRandomSuffix: true,
      prefix: prefix ? `${prefix}` : undefined,
    }
  })
})