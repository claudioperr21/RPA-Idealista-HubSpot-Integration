const logger = require('../../src/utils/logger');

describe('Logger Utilities', () => {
  let originalConsole;

  beforeEach(() => {
    // Store original console methods
    originalConsole = {
      log: console.log,
      warn: console.warn,
      error: console.error
    };

    // Mock console methods
    console.log = jest.fn();
    console.warn = jest.fn();
    console.error = jest.fn();
  });

  afterEach(() => {
    // Restore original console methods
    console.log = originalConsole.log;
    console.warn = originalConsole.warn;
    console.error = originalConsole.error;
  });

  describe('info', () => {
    it('should log info messages with timestamp', () => {
      const message = 'Test info message';
      logger.info(message);

      expect(console.log).toHaveBeenCalledTimes(1);
      const call = console.log.mock.calls[0];
      
      expect(call[0]).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z INFO /);
      expect(call[1]).toBe(message);
    });

    it('should handle multiple arguments', () => {
      const arg1 = 'First argument';
      const arg2 = 'Second argument';
      const arg3 = { key: 'value' };

      logger.info(arg1, arg2, arg3);

      expect(console.log).toHaveBeenCalledTimes(1);
      const call = console.log.mock.calls[0];
      
      expect(call[0]).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z INFO /);
      expect(call[1]).toBe(arg1);
      expect(call[2]).toBe(arg2);
      expect(call[3]).toBe(arg3);
    });

    it('should handle empty arguments', () => {
      logger.info();

      expect(console.log).toHaveBeenCalledTimes(1);
      const call = console.log.mock.calls[0];
      
      expect(call[0]).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z INFO /);
      expect(call).toHaveLength(1);
    });

    it('should handle null and undefined arguments', () => {
      logger.info(null, undefined);

      expect(console.log).toHaveBeenCalledTimes(1);
      const call = console.log.mock.calls[0];
      
      expect(call[0]).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z INFO /);
      expect(call[1]).toBeNull();
      expect(call[2]).toBeUndefined();
    });
  });

  describe('warn', () => {
    it('should log warning messages with timestamp', () => {
      const message = 'Test warning message';
      logger.warn(message);

      expect(console.warn).toHaveBeenCalledTimes(1);
      const call = console.warn.mock.calls[0];
      
      expect(call[0]).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z WARN /);
      expect(call[1]).toBe(message);
    });

    it('should handle multiple arguments', () => {
      const arg1 = 'Warning arg1';
      const arg2 = 'Warning arg2';

      logger.warn(arg1, arg2);

      expect(console.warn).toHaveBeenCalledTimes(1);
      const call = console.warn.mock.calls[0];
      
      expect(call[0]).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z WARN /);
      expect(call[1]).toBe(arg1);
      expect(call[2]).toBe(arg2);
    });

    it('should handle objects and arrays', () => {
      const obj = { error: 'test error', code: 500 };
      const arr = [1, 2, 3];

      logger.warn('Object:', obj, 'Array:', arr);

      expect(console.warn).toHaveBeenCalledTimes(1);
      const call = console.warn.mock.calls[0];
      
      expect(call[0]).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z WARN /);
      expect(call[1]).toBe('Object:');
      expect(call[2]).toEqual(obj);
      expect(call[3]).toBe('Array:');
      expect(call[4]).toEqual(arr);
    });
  });

  describe('error', () => {
    it('should log error messages with timestamp', () => {
      const message = 'Test error message';
      logger.error(message);

      expect(console.error).toHaveBeenCalledTimes(1);
      const call = console.error.mock.calls[0];
      
      expect(call[0]).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z ERROR/);
      expect(call[1]).toBe(message);
    });

    it('should handle Error objects', () => {
      const error = new Error('Test error');
      error.stack = 'Error stack trace';

      logger.error('Error occurred:', error);

      expect(console.error).toHaveBeenCalledTimes(1);
      const call = console.error.mock.calls[0];
      
      expect(call[0]).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z ERROR/);
      expect(call[1]).toBe('Error occurred:');
      expect(call[2]).toBe(error);
    });

    it('should handle multiple error arguments', () => {
      const error1 = new Error('First error');
      const error2 = new Error('Second error');

      logger.error('Multiple errors:', error1, error2);

      expect(console.error).toHaveBeenCalledTimes(1);
      const call = console.error.mock.calls[0];
      
      expect(call[0]).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z ERROR/);
      expect(call[1]).toBe('Multiple errors:');
      expect(call[2]).toBe(error1);
      expect(call[3]).toBe(error2);
    });
  });

  describe('timestamp format', () => {
    it('should use ISO format for timestamps', () => {
      logger.info('Test message');

      const call = console.log.mock.calls[0];
      const timestamp = call[0].split(' ')[0];
      
      // Should match ISO 8601 format
      expect(timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    });

    it('should have consistent timestamp format across all log levels', () => {
      logger.info('Info message');
      logger.warn('Warning message');
      logger.error('Error message');

      const infoCall = console.log.mock.calls[0];
      const warnCall = console.warn.mock.calls[0];
      const errorCall = console.error.mock.calls[0];

      const infoTimestamp = infoCall[0].split(' ')[0];
      const warnTimestamp = warnCall[0].split(' ')[0];
      const errorTimestamp = errorCall[0].split(' ')[0];

      expect(infoTimestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
      expect(warnTimestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
      expect(errorTimestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    });
  });

  describe('log level prefixes', () => {
    it('should include correct level prefixes', () => {
      logger.info('Info message');
      logger.warn('Warning message');
      logger.error('Error message');

      const infoCall = console.log.mock.calls[0];
      const warnCall = console.warn.mock.calls[0];
      const errorCall = console.error.mock.calls[0];

      expect(infoCall[0]).toContain('INFO ');
      expect(warnCall[0]).toContain('WARN ');
      expect(errorCall[0]).toContain('ERROR');
    });

    it('should have consistent spacing in prefixes', () => {
      logger.info('Info message');
      logger.warn('Warning message');
      logger.error('Error message');

      const infoCall = console.log.mock.calls[0];
      const warnCall = console.warn.mock.calls[0];
      const errorCall = console.error.mock.calls[0];

      // INFO and WARN should have space after, ERROR should not
      expect(infoCall[0]).toMatch(/INFO /);
      expect(warnCall[0]).toMatch(/WARN /);
      expect(errorCall[0]).toMatch(/ERROR/);
      expect(errorCall[0]).not.toMatch(/ERROR /);
    });
  });

  describe('performance', () => {
    it('should handle high volume logging', () => {
      const startTime = Date.now();
      
      for (let i = 0; i < 1000; i++) {
        logger.info(`Message ${i}`);
      }
      
      const endTime = Date.now();
      
      expect(console.log).toHaveBeenCalledTimes(1000);
      expect(endTime - startTime).toBeLessThan(1000); // Should complete in under 1 second
    });

    it('should handle large objects efficiently', () => {
      const largeObject = {
        data: Array.from({ length: 1000 }, (_, i) => ({ id: i, value: `value-${i}` }))
      };

      logger.info('Large object:', largeObject);

      expect(console.log).toHaveBeenCalledTimes(1);
      const call = console.log.mock.calls[0];
      expect(call[2]).toBe(largeObject);
    });
  });
});
