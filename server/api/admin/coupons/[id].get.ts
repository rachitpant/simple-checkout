import { eq } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { coupons } from '~~/server/database/schema'
import type { Coupon } from '~~/types'
import { requireAdminSession } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  const id = parseInt(event.context.params!.id)

  if (isNaN(id)) {
    throw createError({
      statusCode: 400,
      message: 'Invalid coupon ID.'
    })
  }

  try {
    const coupon = await useDB().select()
      .from(coupons)
      .where(eq(coupons.id, id))
      .get()

    if (!coupon) {
      throw createError({
        statusCode: 404,
        message: 'Coupon not found.'
      })
    }

    return { data: coupon as Coupon }
  }
  catch (error: unknown) {
    if (error instanceof Error && 'statusCode' in error) {
      throw error
    }
    throw createError({
      statusCode: 500,
      message: 'Unable to fetch coupon.'
    })
  }
})
