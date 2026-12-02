import { asc, eq } from 'drizzle-orm';

import { getDb } from './client';
import { pantryItems, type PantryItem } from './schema';

export type PantryItemInput = {
  name: string;
  quantity: number;
  expiryDate: string;
  imageUri?: string | null;
  notificationId?: string | null;
};

export function getAllPantryItems(): PantryItem[] {
  const db = getDb();
  return db.select().from(pantryItems).orderBy(asc(pantryItems.expiryDate)).all();
}

export function getPantryItemById(id: number): PantryItem | null {
  const db = getDb();
  const rows = db.select().from(pantryItems).where(eq(pantryItems.id, id)).all();
  return rows[0] ?? null;
}

export function createPantryItem(input: PantryItemInput): PantryItem {
  const db = getDb();
  return db
    .insert(pantryItems)
    .values({
      name: input.name.trim(),
      quantity: input.quantity,
      expiryDate: input.expiryDate,
      imageUri: input.imageUri ?? null,
      notificationId: input.notificationId ?? null,
      createdAt: new Date().toISOString(),
    })
    .returning()
    .get();
}

export function updatePantryItem(id: number, input: Partial<PantryItemInput>): PantryItem | null {
  const db = getDb();
  const updated = db
    .update(pantryItems)
    .set({
      ...(input.name !== undefined ? { name: input.name.trim() } : {}),
      ...(input.quantity !== undefined ? { quantity: input.quantity } : {}),
      ...(input.expiryDate !== undefined ? { expiryDate: input.expiryDate } : {}),
      ...(input.imageUri !== undefined ? { imageUri: input.imageUri } : {}),
      ...(input.notificationId !== undefined ? { notificationId: input.notificationId } : {}),
    })
    .where(eq(pantryItems.id, id))
    .returning()
    .get();

  return updated ?? null;
}

export function deletePantryItem(id: number): void {
  const db = getDb();
  db.delete(pantryItems).where(eq(pantryItems.id, id)).run();
}
