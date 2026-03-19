import { useDB } from '~~/server/database';
import { menuItems } from '~~/server/database/schema';
import type { MenuItem } from '~~/types';
import { eq } from 'drizzle-orm';
import { requireAdminSession } from '~~/server/utils/auth';

const unableToUpdateMenuItemError = createError({
  statusCode: 422,
  message: 'Unable to save the menu item. Please fill in all fields, ensure the item has an image, and enter a valid price greater than 0.',
})

export default defineEventHandler(async (event) => {
  await requireAdminSession(event);
  const id = parseInt(event.context.params!.id);
  const { createdAt, updatedAt, ...updatesWithoutTimeStamp } = await readBody(event);

  try {
    const updatedMenuItem = await useDB().update(menuItems)
      .set(updatesWithoutTimeStamp)
      .where(eq(menuItems.id, id))
      .returning()
      .get();

    setResponseStatus(event, 200);
    return updatedMenuItem as MenuItem;
  } catch (error) {
    throw unableToUpdateMenuItemError;
  }
});
