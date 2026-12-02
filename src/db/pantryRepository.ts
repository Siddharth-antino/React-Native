import { asc, eq } from 'drizzle-orm';

import { getAvailableStockLimit } from '@/utils/pantryValidation';

import { getDb } from './client';
import { pantryItems, type PantryItem } from './schema';

export type PantryItemInput = {
  name: string;
  quantity: number;
  expiryDate: string;
  imageUri?: string | null;
  notificationId?: string | null;
  productId?: number | null;
  maxStock?: number | null;
};

export function getProductQuantityInPantry(productId: number, excludeItemId?: number): number {
  const db = getDb();
  const rows = db.select().from(pantryItems).where(eq(pantryItems.productId, productId)).all();
  return rows.reduce((sum, row) => {
    if (excludeItemId !== undefined && row.id === excludeItemId) {
      return sum;
    }
    return sum + row.quantity;
  }, 0);
}

function assertWithinStockLimit(params: {
  quantity: number;
  productId: number | null;
  maxStock: number | null;
  excludeItemId?: number;
}): void {
  const { quantity, productId, maxStock, excludeItemId } = params;
  if (maxStock === null) {
    return;
  }

  const usedByOthers =
    productId !== null ? getProductQuantityInPantry(productId, excludeItemId) : 0;
  const available = getAvailableStockLimit(maxStock, usedByOthers);
  if (available !== null && quantity > available) {
    throw new Error(
      available < 1
        ? 'No stock remaining for this product.'
        : `Quantity cannot exceed available stock (${available}).`,
    );
  }
}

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
  const productId = input.productId ?? null;
  const maxStock = input.maxStock ?? null;

  assertWithinStockLimit({
    quantity: input.quantity,
    productId,
    maxStock,
  });

  const db = getDb();
  return db
    .insert(pantryItems)
    .values({
      name: input.name.trim(),
      quantity: input.quantity,
      expiryDate: input.expiryDate,
      imageUri: input.imageUri ?? null,
      notificationId: input.notificationId ?? null,
      productId,
      maxStock,
      createdAt: new Date().toISOString(),
    })
    .returning()
    .get();
}

export function updatePantryItem(id: number, input: Partial<PantryItemInput>): PantryItem | null {
  const existing = getPantryItemById(id);
  if (!existing) {
    return null;
  }

  const nextProductId = input.productId !== undefined ? input.productId : existing.productId;
  const nextMaxStock = input.maxStock !== undefined ? input.maxStock : existing.maxStock;
  const nextQuantity = input.quantity !== undefined ? input.quantity : existing.quantity;

  if (
    input.quantity !== undefined ||
    input.maxStock !== undefined ||
    input.productId !== undefined
  ) {
    assertWithinStockLimit({
      quantity: nextQuantity,
      productId: nextProductId,
      maxStock: nextMaxStock,
      excludeItemId: id,
    });
  }

  const db = getDb();
  const updated = db
    .update(pantryItems)
    .set({
      ...(input.name !== undefined ? { name: input.name.trim() } : {}),
      ...(input.quantity !== undefined ? { quantity: input.quantity } : {}),
      ...(input.expiryDate !== undefined ? { expiryDate: input.expiryDate } : {}),
      ...(input.imageUri !== undefined ? { imageUri: input.imageUri } : {}),
      ...(input.notificationId !== undefined ? { notificationId: input.notificationId } : {}),
      ...(input.productId !== undefined ? { productId: input.productId } : {}),
      ...(input.maxStock !== undefined ? { maxStock: input.maxStock } : {}),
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
