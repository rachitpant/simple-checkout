import Stripe from 'stripe'
import { z } from 'zod'
import { requireAdminSession } from '~~/server/utils/auth'
import { useDB } from '~~/server/database'
import { restaurantSettings } from '~~/server/database/schema'

const config = useRuntimeConfig()
const stripe = new Stripe(config.stripeSecretKey, { apiVersion: '2025-06-30.basil' })

const schema = z.object({
  businessName: z.string().max(100).optional(),
  supportEmail: z.string().email().optional().or(z.literal('')),
  supportPhone: z.string().max(20).optional().or(z.literal('')),
  supportUrl: z.string().url().optional().or(z.literal('')),
  statementDescriptor: z.string().min(5).max(22).optional().or(z.literal(''))
})

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)

  const db = useDB()
  const settings = await db.select().from(restaurantSettings).limit(1).then(r => r[0])
  if (!settings?.stripeAccountId) {
    throw createError({ statusCode: 400, message: 'Stripe account not configured' })
  }

  const body = await readBody(event)
  const validated = schema.parse(body)

  const updateParams: Stripe.AccountUpdateParams = {
    business_profile: {
      ...(validated.businessName !== undefined && { name: validated.businessName || undefined }),
      ...(validated.supportEmail !== undefined && { support_email: validated.supportEmail || undefined }),
      ...(validated.supportPhone !== undefined && { support_phone: validated.supportPhone || undefined }),
      ...(validated.supportUrl !== undefined && { support_url: validated.supportUrl || undefined })
    }
  }

  if (validated.statementDescriptor !== undefined && validated.statementDescriptor) {
    updateParams.settings = {
      payments: { statement_descriptor: validated.statementDescriptor.toUpperCase() }
    }
  }

  await stripe.accounts.update(settings.stripeAccountId, updateParams)

  return { success: true }
})
