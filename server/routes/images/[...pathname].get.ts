import { z } from 'zod'

export default eventHandler(async (event) => {
  const { pathname } = await getValidatedRouterParams(event, z.object({
    pathname: z.string()// for safety
  }).parse)

  return hubBlob().serve(event, pathname)
})
