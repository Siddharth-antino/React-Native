import { z } from 'zod';

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export function formatDateToIso(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateString(value: string): Date | null {
  const match = DATE_PATTERN.exec(value.trim());
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const parsed = new Date(year, month - 1, day);
  const matchesInput =
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day;

  return matchesInput ? parsed : null;
}

export function parsePositiveQuantity(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) {
    return null;
  }

  const parsed = Number.parseInt(trimmed, 10);
  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    return null;
  }

  return parsed;
}

export function parseOptionalNonNegativeInt(raw?: string): number | null {
  if (!raw) {
    return null;
  }
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) {
    return null;
  }

  const parsed = Number.parseInt(trimmed, 10);
  if (!Number.isSafeInteger(parsed) || parsed < 0) {
    return null;
  }

  return parsed;
}

export function getAvailableStockLimit(
  maxStock: number | null,
  usedByOtherItems: number,
): number | null {
  if (maxStock === null) {
    return null;
  }
  return Math.max(0, maxStock - Math.max(0, usedByOtherItems));
}

export function isValidDateString(value: string): boolean {
  return parseDateString(value) !== null;
}

export function isFutureDate(value: string, today: Date = new Date()): boolean {
  const candidate = parseDateString(value);
  if (!candidate) {
    return false;
  }

  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return candidate.getTime() > startOfToday.getTime();
}

export function getTomorrowDate(baseDate: Date = new Date()): Date {
  return new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + 1);
}

export function formatOffsetDate(daysFromToday: number, baseDate: Date = new Date()): string {
  const target = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate() + daysFromToday,
  );
  return formatDateToIso(target);
}

export function createPantryItemSchema(maxQuantity: number | null) {
  return z.object({
    name: z.string().trim().min(1, 'Item name is required'),
    quantity: z
      .string()
      .refine((val) => parsePositiveQuantity(val) !== null, {
        message: 'Quantity must be a whole number of at least 1',
      })
      .refine(() => maxQuantity === null || maxQuantity >= 1, {
        message: 'No stock remaining for this product',
      })
      .refine(
        (val) => {
          if (maxQuantity === null || maxQuantity < 1) {
            return true;
          }
          const parsed = parsePositiveQuantity(val);
          if (parsed === null) {
            return true;
          }
          return parsed <= maxQuantity;
        },
        {
          message: `Quantity cannot exceed available stock (${maxQuantity ?? 0})`,
        },
      ),
    expiryDate: z
      .string()
      .refine((val) => isValidDateString(val), {
        message: 'Please select a valid expiry date',
      })
      .refine((val) => isFutureDate(val), {
        message: 'Expiry date must be in the future',
      }),
  });
}

export const pantryItemSchema = createPantryItemSchema(null);

export type PantryFormValues = z.infer<typeof pantryItemSchema>;
