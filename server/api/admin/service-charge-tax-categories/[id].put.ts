import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDB } from '~~/server/database'
import { serviceChargeTaxCategories, serviceChargeTaxItemOverrides, taxGroupRateOverrides } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

const updateSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional().nullable(),
  rate: z.coerce.number().min(0).max(100),
  rateTakeout: z.coerce.number().min(0).max(100).optional().nullable(),
  rateDinein: z.coerce.number().min(0).max(100).optional().nullable(),
  appliesTo: z.enum(['all', 'takeout', 'dinein']),
  effectiveImmediately: z.boolean().default(true),
  effectiveFrom: z.string().optional(),
  inPlaceUpdate: z.boolean().default(false),
  sortOrder: z.coerce.number().optional(),
  conditionType: z.enum(['always', 'rate_exceeds']).default('always'),
  conditionThreshold: z.coerce.number().min(0).max(100).optional().nullable()
})

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const id = parseInt(event.context.params!.id)
  if (isNaN(id)) {
    throw createError({ statusCode: 400, message: 'Invalid service charge tax category ID' })
  }

  const body = await readBody(event)
  const validated = updateSchema.parse(body)

  const db = useDB()
  const existing = await db.select().from(serviceChargeTaxCategories).where(eq(serviceChargeTaxCategories.id, id)).get()
  if (!existing) {
    throw createError({ statusCode: 404, message: 'Service charge tax category not found' })
  }

  if (validated.inPlaceUpdate) {
    const newEffectiveFrom = validated.effectiveFrom ? new Date(validated.effectiveFrom) : existing.effectiveFrom

    const updated = await db.update(serviceChargeTaxCategories)
      .set({
        name: validated.name,
        description: validated.description,
        rate: validated.rate / 100,
        rateTakeout: validated.rateTakeout != null ? validated.rateTakeout / 100 : null,
        rateDinein: validated.rateDinein != null ? validated.rateDinein / 100 : null,
        appliesTo: validated.appliesTo,
        effectiveFrom: newEffectiveFrom,
        sortOrder: validated.sortOrder ?? existing.sortOrder,
        conditionType: validated.conditionType,
        conditionThreshold: validated.conditionType === 'rate_exceeds' ? (validated.conditionThreshold ?? null) : null,
        updatedAt: new Date()
      })
      .where(eq(serviceChargeTaxCategories.id, id))
      .returning()
      .get()

    if (existing.lastActiveTaxId) {
      const parentEndDate = new Date(newEffectiveFrom.getTime() - 1000)
      await db.update(serviceChargeTaxCategories)
        .set({ effectiveUntil: parentEndDate, updatedAt: new Date() })
        .where(eq(serviceChargeTaxCategories.id, existing.lastActiveTaxId))
    }

    return { data: updated }
  }

  const newEffectiveFrom = validated.effectiveImmediately
    ? new Date()
    : new Date(validated.effectiveFrom || Date.now())

  const endDate = new Date(newEffectiveFrom.getTime() - 1000)

  await db.update(serviceChargeTaxCategories)
    .set({ effectiveUntil: endDate, updatedAt: new Date() })
    .where(eq(serviceChargeTaxCategories.id, id))

  const newCategory = await db.insert(serviceChargeTaxCategories).values({
    name: validated.name,
    description: validated.description,
    rate: validated.rate / 100,
    rateTakeout: validated.rateTakeout != null ? validated.rateTakeout / 100 : null,
    rateDinein: validated.rateDinein != null ? validated.rateDinein / 100 : null,
    appliesTo: validated.appliesTo,
    effectiveFrom: newEffectiveFrom,
    effectiveUntil: null,
    lastActiveTaxId: id,
    sortOrder: validated.sortOrder ?? existing.sortOrder,
    externalId: existing.externalId,
    sourceTaxCategoryId: existing.sourceTaxCategoryId,
    conditionType: validated.conditionType,
    conditionThreshold: validated.conditionType === 'rate_exceeds' ? (validated.conditionThreshold ?? null) : null
  }).returning().get()

  const [oldOverrides, oldGroupOverrides] = await Promise.all([
    db.select().from(serviceChargeTaxItemOverrides).where(eq(serviceChargeTaxItemOverrides.serviceChargeTaxCategoryId, id)),
    db.select().from(taxGroupRateOverrides).where(eq(taxGroupRateOverrides.taxCategoryId, id))
  ])

  const now = new Date()

  if (oldOverrides.length > 0) {
    await db.insert(serviceChargeTaxItemOverrides).values(
      oldOverrides.map(o => ({
        serviceChargeTaxCategoryId: newCategory.id,
        menuItemId: o.menuItemId,
        rate: o.rate,
        rateTakeout: o.rateTakeout,
        rateDinein: o.rateDinein,
        isExempt: o.isExempt,
        createdAt: now,
        updatedAt: now
      }))
    )
  }

  if (oldGroupOverrides.length > 0) {
    await db.insert(taxGroupRateOverrides).values(
      oldGroupOverrides.map(g => ({
        targetType: g.targetType,
        taxCategoryId: newCategory.id,
        menuItemTaxGroupId: g.menuItemTaxGroupId,
        rate: g.rate,
        rateTakeout: g.rateTakeout,
        rateDinein: g.rateDinein,
        isExempt: g.isExempt
      }))
    )
  }

  return { data: newCategory }
})
