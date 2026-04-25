import { requireAdminSession } from '~~/server/utils/auth'
import { saveGroupOverrides } from '~~/server/utils/taxGroupOverrides'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  const id = parseInt(event.context.params!.id)
  if (isNaN(id)) throw createError({ statusCode: 400, message: 'Invalid ID' })
  const { groupOverrides } = await readBody(event)
  const normalized = (groupOverrides ?? []).map((g: { menuItemTaxGroupId: number, isExempt: boolean, rate: number | null, rateTakeout: number | null, rateDinein: number | null }) => ({
    ...g,
    rate: g.rate != null ? g.rate / 100 : null,
    rateTakeout: g.rateTakeout != null ? g.rateTakeout / 100 : null,
    rateDinein: g.rateDinein != null ? g.rateDinein / 100 : null
  }))
  await saveGroupOverrides('service_charge_tax', id, normalized)
  return { success: true }
})
