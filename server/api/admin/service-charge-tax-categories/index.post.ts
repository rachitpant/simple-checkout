import { z } from 'zod'
import { useDB } from '~~/server/database'
import { serviceChargeTaxCategories } from '~~/server/database/schema'
import { requireAdminSession } from '~~/server/utils/auth'

const createSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  rate: z.coerce.number().min(0).max(100),
  rateTakeout: z.coerce.number().min(0).max(100).optional().nullable(),
  rateDinein: z.coerce.number().min(0).max(100).optional().nullable(),
  appliesTo: z.enum(['all', 'takeout', 'dinein']).default('all'),
  effectiveImmediately: z.boolean().default(true),
  effectiveFrom: z.string().optional(),
  sortOrder: z.coerce.number().default(0),
  externalId: z.string().optional().nullable(),
  conditionType: z.enum(['always', 'rate_exceeds']).default('always'),
  conditionThreshold: z.coerce.number().min(0).max(100).optional().nullable()
})

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const body = await readBody(event)
  const validated = createSchema.parse(body)

  const effectiveFrom = validated.effectiveImmediately
    ? new Date()
    : new Date(validated.effectiveFrom || Date.now())

  const db = useDB()
  const newCategory = await db.insert(serviceChargeTaxCategories).values({
    name: validated.name,
    description: validated.description,
    rate: validated.rate / 100,
    rateTakeout: validated.rateTakeout != null ? validated.rateTakeout / 100 : null,
    rateDinein: validated.rateDinein != null ? validated.rateDinein / 100 : null,
    appliesTo: validated.appliesTo,
    effectiveFrom,
    effectiveUntil: null,
    sortOrder: validated.sortOrder,
    externalId: validated.externalId,
    conditionType: validated.conditionType,
    conditionThreshold: validated.conditionType === 'rate_exceeds' ? (validated.conditionThreshold ?? null) : null
  }).returning().get()

  setResponseStatus(event, 201)
  return { data: newCategory }
})
