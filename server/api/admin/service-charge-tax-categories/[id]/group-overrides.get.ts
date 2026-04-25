import { requireAdminSession } from '~~/server/utils/auth'
import { getGroupOverrides } from '~~/server/utils/taxGroupOverrides'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  const id = parseInt(event.context.params!.id)
  if (isNaN(id)) throw createError({ statusCode: 400, message: 'Invalid ID' })
  return { data: await getGroupOverrides('service_charge_tax', id) }
})
