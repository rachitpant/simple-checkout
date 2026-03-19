import { useDB } from '~~/server/database';
import { menuItems } from '~~/server/database/schema';
import type { MenuItem } from '~~/types';

export default eventHandler(async (event) => {
  const result: MenuItem[] = await useDB().select().from(menuItems).all();
  return result as MenuItem[];
});
