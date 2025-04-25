import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text, real, check } from 'drizzle-orm/sqlite-core';

export const products = sqliteTable('products', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  description: text('description'),
  price: real('price').notNull(),
  image: text('image').notNull(),
  size: text('size').notNull(),
  available_quantity: integer('available_quantity').notNull().default(0),
  available: integer('available', { mode: 'boolean' }).notNull().default(true),
  hidden: integer('hidden', { mode: 'boolean' }).notNull().default(false),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
}, (table) => [
  check('valid_product_fields', sql`
    ${table.name} != '' AND
    ${table.price} != '' AND
    ${table.price} > 0 AND
    ${table.image} != '' AND
    ${table.size} != '' AND
    ${table.available_quantity} >= 0 AND
    (${table.available} IN (0, 1)) AND
    (${table.hidden} IN (0, 1)) AND
    ${table.createdAt} > 0 AND
    ${table.updatedAt} > 0
  `)
]);

export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  firstName: text('first_name'),
  lastName: text('last_name'),
  picture: text('picture'),
  hashedPassword: text('hashed_password'),
  emailVerified: integer('email_verified', { mode: 'boolean' }).notNull().default(false),
  localAccountEmailVerified: integer('local_account_email_verified', { mode: 'boolean' }).notNull().default(false),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as int))`)
});
