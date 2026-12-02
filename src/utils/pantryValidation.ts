import { z } from 'zod';

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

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

export function isValidDateString(value: string): boolean {
  const match = DATE_PATTERN.exec(value.trim());
  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

export function isFutureDate(value: string, today: Date = new Date()): boolean {
  if (!isValidDateString(value)) {
    return false;
  }

  const [year, month, day] = value.trim().split('-').map(Number);
  const candidate = new Date(year, month - 1, day);
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  return candidate.getTime() > startOfToday.getTime();
}

export function formatOffsetDate(daysFromToday: number, baseDate: Date = new Date()): string {
  const target = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate() + daysFromToday,
  );
  const year = target.getFullYear();
  const month = String(target.getMonth() + 1).padStart(2, '0');
  const day = String(target.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const pantryItemSchema = z.object({
  name: z.string().trim().min(1, 'Item name is required'),
  quantity: z.string().refine((val) => parsePositiveQuantity(val) !== null, {
    message: 'Quantity must be a whole number of at least 1',
  }),
  expiryDate: z
    .string()
    .refine((val) => isValidDateString(val), {
      message: 'Use YYYY-MM-DD format (e.g. 2026-12-25)',
    })
    .refine((val) => isFutureDate(val), {
      message: 'Expiry date must be in the future',
    }),
});

export type PantryFormValues = z.infer<typeof pantryItemSchema>;
