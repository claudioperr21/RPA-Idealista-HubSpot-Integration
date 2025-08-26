const { createLimit } = require('../../src/utils/concurrency');

describe('Concurrency Utilities', () => {
  describe('createLimit', () => {
    it('should create a concurrency limiter with specified limit', () => {
      const limit = createLimit(3);
      expect(limit).toBeDefined();
      expect(typeof limit.run).toBe('function');
    });

    it('should execute tasks within concurrency limit', async () => {
      const limit = createLimit(2);
      const results = [];
      const delays = [100, 50, 75, 25];

      const tasks = delays.map((delay, index) => 
        limit.run(async () => {
          await new Promise(resolve => setTimeout(resolve, delay));
          results.push(index);
          return index;
        })
      );

      const startTime = Date.now();
      const taskResults = await Promise.all(tasks);
      const endTime = Date.now();

      // Should execute in parallel with concurrency limit of 2
      expect(taskResults).toEqual([0, 1, 2, 3]);
      expect(results).toEqual([1, 3, 0, 2]); // Order may vary due to timing
      
      // Should take at least the time of the longest task in each batch
      // With concurrency 2, should take at least 100 + 75 = 175ms
      expect(endTime - startTime).toBeGreaterThanOrEqual(150);
    });

    it('should handle errors in tasks', async () => {
      const limit = createLimit(2);
      const error = new Error('Task failed');

      const failingTask = limit.run(async () => {
        throw error;
      });

      const successfulTask = limit.run(async () => {
        return 'success';
      });

      await expect(failingTask).rejects.toThrow('Task failed');
      await expect(successfulTask).resolves.toBe('success');
    });

    it('should handle mixed sync and async tasks', async () => {
      const limit = createLimit(3);
      
      const syncTask = limit.run(() => 'sync result');
      const asyncTask = limit.run(async () => {
        await new Promise(resolve => setTimeout(resolve, 10));
        return 'async result';
      });

      const results = await Promise.all([syncTask, asyncTask]);
      expect(results).toEqual(['sync result', 'async result']);
    });

    it('should handle empty task array', async () => {
      const limit = createLimit(2);
      const tasks = [];
      
      const results = await Promise.all(tasks);
      expect(results).toEqual([]);
    });

    it('should handle single task', async () => {
      const limit = createLimit(2);
      
      const result = await limit.run(async () => {
        await new Promise(resolve => setTimeout(resolve, 10));
        return 'single result';
      });

      expect(result).toBe('single result');
    });

    it('should handle concurrency limit of 1 (sequential execution)', async () => {
      const limit = createLimit(1);
      const results = [];
      const delays = [50, 30, 20];

      const tasks = delays.map((delay, index) => 
        limit.run(async () => {
          await new Promise(resolve => setTimeout(resolve, delay));
          results.push(index);
          return index;
        })
      );

      const startTime = Date.now();
      await Promise.all(tasks);
      const endTime = Date.now();

      // Should execute sequentially
      expect(results).toEqual([0, 1, 2]);
      
      // Should take at least the sum of all delays
      expect(endTime - startTime).toBeGreaterThanOrEqual(90);
    });

    it('should handle high concurrency limit', async () => {
      const limit = createLimit(10);
      const results = [];
      const delays = [10, 20, 30, 40, 50];

      const tasks = delays.map((delay, index) => 
        limit.run(async () => {
          await new Promise(resolve => setTimeout(resolve, delay));
          results.push(index);
          return index;
        })
      );

      const startTime = Date.now();
      await Promise.all(tasks);
      const endTime = Date.now();

      // Should execute all tasks in parallel
      expect(results).toHaveLength(5);
      
      // Should take approximately the time of the longest task
      expect(endTime - startTime).toBeLessThan(100);
    });

    it('should handle tasks that return promises', async () => {
      const limit = createLimit(2);
      
      const task1 = limit.run(() => Promise.resolve('promise 1'));
      const task2 = limit.run(() => Promise.resolve('promise 2'));

      const results = await Promise.all([task1, task2]);
      expect(results).toEqual(['promise 1', 'promise 2']);
    });

    it('should handle tasks that throw immediately', async () => {
      const limit = createLimit(2);
      
      const failingTask = limit.run(() => {
        throw new Error('Immediate error');
      });

      await expect(failingTask).rejects.toThrow('Immediate error');
    });

    it('should handle tasks that reject promises', async () => {
      const limit = createLimit(2);
      
      const failingTask = limit.run(() => 
        Promise.reject(new Error('Promise rejection'))
      );

      await expect(failingTask).rejects.toThrow('Promise rejection');
    });

    it('should maintain order of task completion when possible', async () => {
      const limit = createLimit(2);
      const results = [];

      const task1 = limit.run(async () => {
        await new Promise(resolve => setTimeout(resolve, 100));
        results.push('task1');
        return 'task1';
      });

      const task2 = limit.run(async () => {
        await new Promise(resolve => setTimeout(resolve, 50));
        results.push('task2');
        return 'task2';
      });

      const task3 = limit.run(async () => {
        await new Promise(resolve => setTimeout(resolve, 25));
        results.push('task3');
        return 'task3';
      });

      await Promise.all([task1, task2, task3]);

      // task2 and task3 should complete before task1 due to shorter delays
      expect(results[0]).toBe('task3');
      expect(results[1]).toBe('task2');
      expect(results[2]).toBe('task1');
    });

    it('should handle zero concurrency limit', () => {
      expect(() => createLimit(0)).toThrow();
    });

    it('should handle negative concurrency limit', () => {
      expect(() => createLimit(-1)).toThrow();
    });

    it('should handle non-numeric concurrency limit', () => {
      expect(() => createLimit('invalid')).toThrow();
    });
  });
});
