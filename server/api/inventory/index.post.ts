import { useDB } from '~~/server/database';
import { menuItems } from '~~/server/database/schema';
import type { MenuItem } from '~~/types';
import { requireAdminSession } from '~~/server/utils/auth';

const unableToAddMenuItemError = createError({
  statusCode: 422,
  message: 'Unable to add the menu item. Please fill in all fields, ensure the item has an image, and enter a valid price greater than 0.',
})

export default eventHandler(async (event) => {
  await requireAdminSession(event);
  type NewMenuItem = typeof menuItems.$inferInsert;
  const newMenuItem: NewMenuItem = await readBody(event);
  try {
    const result = await useDB().insert(menuItems).values(newMenuItem).returning().get();
    setResponseStatus(event, 201)
    return result as MenuItem;
  } catch (error) {
    throw unableToAddMenuItemError;
  }
});
