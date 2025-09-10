
import { weeks, products, inventory } from '~~/server/database/schema'
import { eq, and } from 'drizzle-orm'
import { useDB } from '~~/server/database';
import { requireAdminSession } from '~~/server/utils/auth';

export default defineEventHandler(async (event) => {
  await requireAdminSession(event);
  try {
    const db = useDB();
    const { startDate, endDate, products: productUpdates } = await readBody(event)

    if (!startDate || !endDate || !Array.isArray(productUpdates)) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Missing required fields: startDate, endDate, and products array'
      })
    }

    const startTimestamp = new Date(startDate)
    const endTimestamp = new Date(endDate)

    // Check if a week with this end date already exists
    const existingWeek = await db.select()
      .from(weeks)
      .where(eq(weeks.endDate, endTimestamp))
      .limit(1)

    let weekId: number

    if (existingWeek.length > 0) {
      // Update existing week to active status
      await db.update(weeks)
        .set({ 
          status: 'active',
          updatedAt: new Date()
        })
        .where(eq(weeks.id, existingWeek[0].id))
      
      weekId = existingWeek[0].id
    } else {
      // Create new week
      const newWeek = await db.insert(weeks)
        .values({
          startDate: startTimestamp,
          endDate: endTimestamp,
          status: 'active'
        })
        .returning()
      
      weekId = newWeek[0].id
    }

    // Update product quantities and create inventory records
    for (const productUpdate of productUpdates) {
      if (productUpdate.available_quantity > 0) {
        // Update product quantity
        await db.update(products)
          .set({ 
            available_quantity: productUpdate.available_quantity,
            available: true,
            updatedAt: new Date()
          })
          .where(eq(products.id, productUpdate.id))

          // Create new inventory record
          await db.insert(inventory)
            .values({
              weekId,
              productId: productUpdate.id,
              initialInventory: productUpdate.available_quantity,
              reservedForSubscribers: 0
            })

      }
    }

    return {
      success: true,
      message: 'Week opened successfully',
      weekId
    }

  } catch (error: any) {
    console.error('Error opening new week:', error)
    throw createError({
      statusCode: 500,
      statusMessage: error.message || 'Failed to open new week'
    })
  }
})
