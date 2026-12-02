import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const pantryItems = sqliteTable('pantry_items', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  quantity: integer('quantity').notNull(),
  expiryDate: text('expiry_date').notNull(),
  imageUri: text('image_uri'),
  notificationId: text('notification_id'),
  productId: integer('product_id'),
  maxStock: integer('max_stock'),
  createdAt: text('created_at').notNull(),
});

export type PantryItem = typeof pantryItems.$inferSelect;
export type NewPantryItem = typeof pantryItems.$inferInsert;
