import { drizzle } from 'drizzle-orm/d1';
import * as schema from './schema';

export function useDB() {
  return drizzle(hubDatabase(), { schema });
}