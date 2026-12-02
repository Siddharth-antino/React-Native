import type { PantryItem } from '@/db/schema';
import {
  createPantryItem,
  deletePantryItem,
  getAllPantryItems,
  getProductQuantityInPantry,
  updatePantryItem,
} from '@/db/pantryRepository';

type WhereCondition = {
  column: string;
  value: unknown;
};

let mockRows: PantryItem[] = [];
let nextId = 1;

function filterRows(condition?: WhereCondition): PantryItem[] {
  if (!condition) {
    return mockRows;
  }
  return mockRows.filter((row) => {
    if (condition.column === 'id') {
      return row.id === condition.value;
    }
    if (condition.column === 'product_id') {
      return row.productId === condition.value;
    }
    return true;
  });
}

const mockDb = {
  select: () => ({
    from: () => ({
      orderBy: () => ({
        all: () => [...mockRows].sort((a, b) => a.expiryDate.localeCompare(b.expiryDate)),
      }),
      where: (condition: WhereCondition) => ({
        all: () => filterRows(condition),
      }),
    }),
  }),
  insert: () => ({
    values: (values: Omit<PantryItem, 'id'>) => ({
      returning: () => ({
        get: () => {
          const created: PantryItem = {
            ...values,
            id: nextId++,
          };
          mockRows.push(created);
          return created;
        },
      }),
    }),
  }),
  update: () => ({
    set: (updates: Partial<PantryItem>) => ({
      where: (condition: WhereCondition) => ({
        returning: () => ({
          get: () => {
            const index = mockRows.findIndex((row) => row.id === condition.value);
            if (index === -1) {
              return undefined;
            }
            const updated: PantryItem = {
              ...mockRows[index],
              ...updates,
            };
            mockRows[index] = updated;
            return updated;
          },
        }),
      }),
    }),
  }),
  delete: () => ({
    where: (condition: WhereCondition) => ({
      run: () => {
        mockRows = mockRows.filter((row) => row.id !== condition.value);
      },
    }),
  }),
};

jest.mock('@/db/client', () => ({
  getDb: () => mockDb,
}));

jest.mock('drizzle-orm', () => {
  const actual = jest.requireActual<typeof import('drizzle-orm')>('drizzle-orm');
  return {
    ...actual,
    eq: (col: { name: string }, value: unknown) => ({ column: col.name, value }),
  };
});

describe('pantryRepository', () => {
  beforeEach(() => {
    mockRows = [];
    nextId = 1;
  });

  it('creates items, trims names, and tracks total quantity per catalogue product', () => {
    const first = createPantryItem({
      name: '  Apple  ',
      quantity: 3,
      expiryDate: '2027-06-10',
      productId: 101,
      maxStock: 5,
    });
    createPantryItem({
      name: 'Apple',
      quantity: 1,
      expiryDate: '2027-06-20',
      productId: 101,
      maxStock: 5,
    });

    expect(first.name).toBe('Apple');
    expect(getProductQuantityInPantry(101)).toBe(4);
    expect(getProductQuantityInPantry(101, first.id)).toBe(1);
    expect(getAllPantryItems()).toHaveLength(2);
  });

  it('throws when creating an item that exceeds remaining catalogue stock', () => {
    createPantryItem({
      name: 'Olive Oil',
      quantity: 4,
      expiryDate: '2027-08-01',
      productId: 202,
      maxStock: 5,
    });

    expect(() =>
      createPantryItem({
        name: 'Olive Oil',
        quantity: 2,
        expiryDate: '2027-09-01',
        productId: 202,
        maxStock: 5,
      }),
    ).toThrow('Quantity cannot exceed available stock (1).');
  });

  it('enforces remaining stock across batches when updating an item', () => {
    const batchA = createPantryItem({
      name: 'Almond Milk',
      quantity: 2,
      expiryDate: '2027-07-01',
      productId: 303,
      maxStock: 5,
    });
    createPantryItem({
      name: 'Almond Milk',
      quantity: 2,
      expiryDate: '2027-07-15',
      productId: 303,
      maxStock: 5,
    });

    const validUpdate = updatePantryItem(batchA.id, { quantity: 3 });
    expect(validUpdate?.quantity).toBe(3);

    expect(() => updatePantryItem(batchA.id, { quantity: 4 })).toThrow(
      'Quantity cannot exceed available stock (3).',
    );
  });

  it('allows unlimited quantity for manual items without maxStock and supports deletion', () => {
    const manual = createPantryItem({
      name: 'Homemade Spice Mix',
      quantity: 25,
      expiryDate: '2027-12-01',
    });

    const updated = updatePantryItem(manual.id, { quantity: 100 });
    expect(updated?.quantity).toBe(100);

    deletePantryItem(manual.id);
    expect(getAllPantryItems()).toHaveLength(0);
    expect(updatePantryItem(manual.id, { quantity: 1 })).toBeNull();
  });
});
