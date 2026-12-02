import {
  createPantryItemSchema,
  formatDateToIso,
  formatOffsetDate,
  getAvailableStockLimit,
  getTomorrowDate,
  isFutureDate,
  isValidDateString,
  parseDateString,
  parseOptionalNonNegativeInt,
  parsePositiveQuantity,
} from '@/utils/pantryValidation';

describe('pantryValidation helpers', () => {
  describe('parsePositiveQuantity', () => {
    it('parses valid positive whole numbers and trims whitespace', () => {
      expect(parsePositiveQuantity('1')).toBe(1);
      expect(parsePositiveQuantity(' 25 ')).toBe(25);
    });

    it('rejects zero, negatives, decimals, and non-numeric values', () => {
      expect(parsePositiveQuantity('0')).toBeNull();
      expect(parsePositiveQuantity('-4')).toBeNull();
      expect(parsePositiveQuantity('2.5')).toBeNull();
      expect(parsePositiveQuantity('abc')).toBeNull();
      expect(parsePositiveQuantity('')).toBeNull();
    });
  });

  describe('parseOptionalNonNegativeInt', () => {
    it('parses zero and positive integers', () => {
      expect(parseOptionalNonNegativeInt('0')).toBe(0);
      expect(parseOptionalNonNegativeInt(' 18 ')).toBe(18);
    });

    it('returns null for missing or invalid strings', () => {
      expect(parseOptionalNonNegativeInt(undefined)).toBeNull();
      expect(parseOptionalNonNegativeInt('')).toBeNull();
      expect(parseOptionalNonNegativeInt('-1')).toBeNull();
      expect(parseOptionalNonNegativeInt('3.14')).toBeNull();
      expect(parseOptionalNonNegativeInt('ten')).toBeNull();
    });
  });

  describe('date helpers', () => {
    it('parses valid YYYY-MM-DD dates and rejects overflow dates', () => {
      const parsed = parseDateString('2027-05-15');
      expect(parsed).not.toBeNull();
      expect(parsed?.getFullYear()).toBe(2027);
      expect(parsed?.getMonth()).toBe(4);
      expect(parsed?.getDate()).toBe(15);

      expect(isValidDateString('2027-05-15')).toBe(true);
      expect(isValidDateString('2027-02-30')).toBe(false);
      expect(isValidDateString('15-05-2027')).toBe(false);
    });

    it('validates future dates strictly after today', () => {
      const fixedToday = new Date(2027, 4, 10, 14, 30);
      expect(isFutureDate('2027-05-11', fixedToday)).toBe(true);
      expect(isFutureDate('2027-05-10', fixedToday)).toBe(false);
      expect(isFutureDate('2027-05-09', fixedToday)).toBe(false);
      expect(isFutureDate('invalid', fixedToday)).toBe(false);
    });

    it('computes tomorrow and offset ISO strings', () => {
      const base = new Date(2027, 0, 30);
      expect(formatDateToIso(getTomorrowDate(base))).toBe('2027-01-31');
      expect(formatOffsetDate(3, base)).toBe('2027-02-02');
    });
  });

  describe('getAvailableStockLimit', () => {
    it('returns null when item has no max stock limit', () => {
      expect(getAvailableStockLimit(null, 4)).toBeNull();
    });

    it('subtracts quantities used in other batches and clamps at zero', () => {
      expect(getAvailableStockLimit(10, 3)).toBe(7);
      expect(getAvailableStockLimit(5, 5)).toBe(0);
      expect(getAvailableStockLimit(5, 9)).toBe(0);
    });
  });

  describe('createPantryItemSchema', () => {
    const tomorrowIso = formatOffsetDate(1);

    it('accepts valid manual item when maxQuantity is null', () => {
      const schema = createPantryItemSchema(null);
      const result = schema.safeParse({
        name: 'Homemade Granola',
        quantity: '150',
        expiryDate: tomorrowIso,
      });
      expect(result.success).toBe(true);
    });

    it('accepts quantity up to maxQuantity and rejects above maxQuantity', () => {
      const schema = createPantryItemSchema(5);

      const okResult = schema.safeParse({
        name: 'Honey Jar',
        quantity: '5',
        expiryDate: tomorrowIso,
      });
      expect(okResult.success).toBe(true);

      const overResult = schema.safeParse({
        name: 'Honey Jar',
        quantity: '6',
        expiryDate: tomorrowIso,
      });
      expect(overResult.success).toBe(false);
      if (!overResult.success) {
        expect(overResult.error.issues[0]?.message).toBe(
          'Quantity cannot exceed available stock (5)',
        );
      }
    });

    it('rejects adding items when available stock is zero', () => {
      const schema = createPantryItemSchema(0);
      const result = schema.safeParse({
        name: 'Sold Out Cereal',
        quantity: '1',
        expiryDate: tomorrowIso,
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe('No stock remaining for this product');
      }
    });

    it('rejects empty name and non-future expiry dates', () => {
      const schema = createPantryItemSchema(null);
      const todayIso = formatDateToIso(new Date());
      const result = schema.safeParse({
        name: '   ',
        quantity: '1',
        expiryDate: todayIso,
      });
      expect(result.success).toBe(false);
    });
  });
});
