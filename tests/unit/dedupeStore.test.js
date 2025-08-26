const { seen, hashKey } = require('../../src/ingest/dedupeStore');
const fs = require('fs');
const crypto = require('crypto');

// Mock fs and crypto
jest.mock('fs');
jest.mock('crypto');

describe('Deduplication Store', () => {
  let mockHash;
  let mockDigest;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup crypto mock
    mockDigest = jest.fn().mockReturnValue('test-hash-123');
    mockHash = {
      update: jest.fn().mockReturnThis(),
      digest: mockDigest
    };
    crypto.createHash.mockReturnValue(mockHash);
  });

  describe('hashKey', () => {
    it('should create hash from lead data', () => {
      const lead = {
        email: 'test@example.com',
        leadDateISO: '2024-01-15T10:30:00.000Z',
        ilc: 'test-ilc-code'
      };

      const result = hashKey(lead);

      expect(crypto.createHash).toHaveBeenCalledWith('sha256');
      expect(mockHash.update).toHaveBeenCalledWith('test@example.com|2024-01-15T10:30:00.000Z|test-ilc-code');
      expect(mockHash.digest).toHaveBeenCalledWith('hex');
      expect(result).toBe('test-hash-123');
    });

    it('should handle different lead data', () => {
      const lead = {
        email: 'different@example.com',
        leadDateISO: '2024-01-16T11:45:00.000Z',
        ilc: 'different-ilc-code'
      };

      hashKey(lead);

      expect(mockHash.update).toHaveBeenCalledWith('different@example.com|2024-01-16T11:45:00.000Z|different-ilc-code');
    });

    it('should handle empty or null values', () => {
      const lead = {
        email: '',
        leadDateISO: null,
        ilc: undefined
      };

      hashKey(lead);

      expect(mockHash.update).toHaveBeenCalledWith('||');
    });
  });

  describe('seen', () => {
    beforeEach(() => {
      // Mock fs.existsSync to return false initially (no existing ledger)
      fs.existsSync.mockReturnValue(false);
      fs.readFileSync.mockReturnValue('[]');
      fs.writeFileSync.mockImplementation(() => {});
    });

    it('should return false for new lead and add to store', () => {
      const lead = {
        email: 'new@example.com',
        leadDateISO: '2024-01-15T10:30:00.000Z',
        ilc: 'test-ilc-code'
      };

      const result = seen(lead);

      expect(result).toBe(false);
      expect(fs.writeFileSync).toHaveBeenCalledWith(
        expect.stringContaining('.ledger.json'),
        expect.stringContaining('test-hash-123')
      );
    });

    it('should return true for duplicate lead', () => {
      // Mock existing ledger with the hash
      fs.existsSync.mockReturnValue(true);
      fs.readFileSync.mockReturnValue('["test-hash-123", "other-hash"]');

      const lead = {
        email: 'duplicate@example.com',
        leadDateISO: '2024-01-15T10:30:00.000Z',
        ilc: 'test-ilc-code'
      };

      const result = seen(lead);

      expect(result).toBe(true);
      expect(fs.writeFileSync).not.toHaveBeenCalled();
    });

    it('should handle empty ledger file', () => {
      fs.existsSync.mockReturnValue(true);
      fs.readFileSync.mockReturnValue('[]');

      const lead = {
        email: 'new@example.com',
        leadDateISO: '2024-01-15T10:30:00.000Z',
        ilc: 'test-ilc-code'
      };

      const result = seen(lead);

      expect(result).toBe(false);
      expect(fs.writeFileSync).toHaveBeenCalled();
    });

    it('should handle malformed ledger file', () => {
      fs.existsSync.mockReturnValue(true);
      fs.readFileSync.mockReturnValue('invalid json');

      const lead = {
        email: 'new@example.com',
        leadDateISO: '2024-01-15T10:30:00.000Z',
        ilc: 'test-ilc-code'
      };

      // Should throw JSON parse error
      expect(() => seen(lead)).toThrow();
    });

    it('should persist multiple leads correctly', () => {
      const lead1 = {
        email: 'first@example.com',
        leadDateISO: '2024-01-15T10:30:00.000Z',
        ilc: 'test-ilc-code'
      };

      const lead2 = {
        email: 'second@example.com',
        leadDateISO: '2024-01-15T11:30:00.000Z',
        ilc: 'test-ilc-code'
      };

      // Mock different hashes for different leads
      mockDigest
        .mockReturnValueOnce('hash-1')
        .mockReturnValueOnce('hash-2');

      const result1 = seen(lead1);
      const result2 = seen(lead2);

      expect(result1).toBe(false);
      expect(result2).toBe(false);

      // Should write both hashes to ledger
      expect(fs.writeFileSync).toHaveBeenCalledTimes(2);
      expect(fs.writeFileSync).toHaveBeenCalledWith(
        expect.stringContaining('.ledger.json'),
        expect.stringContaining('hash-1')
      );
      expect(fs.writeFileSync).toHaveBeenCalledWith(
        expect.stringContaining('.ledger.json'),
        expect.stringContaining('hash-2')
      );
    });

    it('should handle file system errors gracefully', () => {
      fs.existsSync.mockImplementation(() => {
        throw new Error('File system error');
      });

      const lead = {
        email: 'test@example.com',
        leadDateISO: '2024-01-15T10:30:00.000Z',
        ilc: 'test-ilc-code'
      };

      expect(() => seen(lead)).toThrow('File system error');
    });

    it('should handle write file errors', () => {
      fs.writeFileSync.mockImplementation(() => {
        throw new Error('Write error');
      });

      const lead = {
        email: 'test@example.com',
        leadDateISO: '2024-01-15T10:30:00.000Z',
        ilc: 'test-ilc-code'
      };

      expect(() => seen(lead)).toThrow('Write error');
    });

    it('should use correct ledger file path', () => {
      const lead = {
        email: 'test@example.com',
        leadDateISO: '2024-01-15T10:30:00.000Z',
        ilc: 'test-ilc-code'
      };

      seen(lead);

      expect(fs.existsSync).toHaveBeenCalledWith(expect.stringContaining('data/.ledger.json'));
      expect(fs.readFileSync).toHaveBeenCalledWith(expect.stringContaining('data/.ledger.json'), 'utf8');
      expect(fs.writeFileSync).toHaveBeenCalledWith(expect.stringContaining('data/.ledger.json'), expect.any(String));
    });

    it('should maintain idempotency across multiple calls', () => {
      const lead = {
        email: 'test@example.com',
        leadDateISO: '2024-01-15T10:30:00.000Z',
        ilc: 'test-ilc-code'
      };

      // First call - should return false and add to store
      const result1 = seen(lead);
      expect(result1).toBe(false);

      // Mock the ledger to now contain the hash
      fs.existsSync.mockReturnValue(true);
      fs.readFileSync.mockReturnValue('["test-hash-123"]');

      // Second call with same lead - should return true
      const result2 = seen(lead);
      expect(result2).toBe(true);
    });
  });
});
