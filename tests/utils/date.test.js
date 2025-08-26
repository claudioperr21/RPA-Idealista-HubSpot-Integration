const { toISO } = require('../../src/utils/date');

describe('Date Utilities', () => {
  describe('toISO', () => {
    it('should convert valid date string to ISO format', () => {
      const input = '2024-01-15T10:30:00Z';
      const result = toISO(input);
      
      expect(result).toBe('2024-01-15T10:30:00.000Z');
    });

    it('should handle date string without timezone', () => {
      const input = '2024-01-15T10:30:00';
      const result = toISO(input);
      
      expect(result).toBe('2024-01-15T10:30:00.000Z');
    });

    it('should handle date string with milliseconds', () => {
      const input = '2024-01-15T10:30:00.123Z';
      const result = toISO(input);
      
      expect(result).toBe('2024-01-15T10:30:00.123Z');
    });

    it('should handle date string with different timezone', () => {
      const input = '2024-01-15T10:30:00+01:00';
      const result = toISO(input);
      
      expect(result).toBe('2024-01-15T09:30:00.000Z');
    });

    it('should handle date only string', () => {
      const input = '2024-01-15';
      const result = toISO(input);
      
      expect(result).toBe('2024-01-15T00:00:00.000Z');
    });

    it('should handle Date object', () => {
      const input = new Date('2024-01-15T10:30:00Z');
      const result = toISO(input);
      
      expect(result).toBe('2024-01-15T10:30:00.000Z');
    });

    it('should handle timestamp number', () => {
      const input = 1705312200000; // 2024-01-15T10:30:00Z
      const result = toISO(input);
      
      expect(result).toBe('2024-01-15T10:30:00.000Z');
    });

    it('should handle invalid date string', () => {
      const input = 'invalid-date';
      
      expect(() => toISO(input)).toThrow();
    });

    it('should handle null input', () => {
      expect(() => toISO(null)).toThrow();
    });

    it('should handle undefined input', () => {
      expect(() => toISO(undefined)).toThrow();
    });

    it('should handle empty string', () => {
      expect(() => toISO('')).toThrow();
    });

    it('should preserve timezone information correctly', () => {
      const input = '2024-01-15T10:30:00+02:00';
      const result = toISO(input);
      
      // Should convert to UTC (subtract 2 hours)
      expect(result).toBe('2024-01-15T08:30:00.000Z');
    });

    it('should handle leap year dates', () => {
      const input = '2024-02-29T10:30:00Z';
      const result = toISO(input);
      
      expect(result).toBe('2024-02-29T10:30:00.000Z');
    });

    it('should handle end of month dates', () => {
      const input = '2024-01-31T23:59:59Z';
      const result = toISO(input);
      
      expect(result).toBe('2024-01-31T23:59:59.000Z');
    });

    it('should handle different date formats', () => {
      const formats = [
        '2024-01-15T10:30:00Z',
        '2024-01-15T10:30:00.000Z',
        '2024-01-15T10:30:00+00:00',
        '2024-01-15T10:30:00.000+00:00'
      ];

      formats.forEach(format => {
        const result = toISO(format);
        expect(result).toMatch(/^2024-01-15T10:30:00\.000Z$/);
      });
    });
  });
});
