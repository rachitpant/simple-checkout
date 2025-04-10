import { products } from '~~/server/database/schema';

export interface Image {
  url: string;
  caption: string;
}

export type Product = typeof products.$inferSelect;