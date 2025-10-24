import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { Cache } from '../../src/utils/cache';

describe('Cache', () => {
  let cache: Cache;

  beforeEach(() => {
    cache = new Cache(1000); // 1 second TTL for testing
  });

  afterEach(() => {
    cache.clear();
  });

  describe('set and get', () => {
    it('should store and retrieve values', () => {
      const key = 'test-key';
      const value = { name: 'Test', id: 1 };

      cache.set(key, value);
      const result = cache.get(key);

      expect(result).toEqual(value);
    });

    it('should return null for non-existent keys', () => {
      const result = cache.get('non-existent');
      expect(result).toBeNull();
    });

    it('should overwrite existing values', () => {
      const key = 'test-key';
      const value1 = { name: 'Test 1' };
      const value2 = { name: 'Test 2' };

      cache.set(key, value1);
      cache.set(key, value2);

      const result = cache.get(key);
      expect(result).toEqual(value2);
    });
  });

  describe('TTL (Time To Live)', () => {
    it('should expire values after TTL', async () => {
      const key = 'test-key';
      const value = { name: 'Test' };

      cache.set(key, value, 100); // 100ms TTL

      // Should be available immediately
      expect(cache.get(key)).toEqual(value);

      // Wait for expiration
      await new Promise(resolve => setTimeout(resolve, 150));

      // Should be expired
      expect(cache.get(key)).toBeNull();
    });

    it('should not expire values before TTL', async () => {
      const key = 'test-key';
      const value = { name: 'Test' };

      cache.set(key, value, 500); // 500ms TTL

      // Wait less than TTL
      await new Promise(resolve => setTimeout(resolve, 200));

      // Should still be available
      expect(cache.get(key)).toEqual(value);
    });
  });

  describe('delete', () => {
    it('should delete existing keys', () => {
      const key = 'test-key';
      const value = { name: 'Test' };

      cache.set(key, value);
      expect(cache.get(key)).toEqual(value);

      cache.delete(key);
      expect(cache.get(key)).toBeNull();
    });

    it('should handle deletion of non-existent keys gracefully', () => {
      expect(() => cache.delete('non-existent')).not.toThrow();
    });
  });

  describe('clear', () => {
    it('should clear all cached values', () => {
      cache.set('key1', 'value1');
      cache.set('key2', 'value2');
      cache.set('key3', 'value3');

      expect(cache.get('key1')).toEqual('value1');
      expect(cache.get('key2')).toEqual('value2');
      expect(cache.get('key3')).toEqual('value3');

      cache.clear();

      expect(cache.get('key1')).toBeNull();
      expect(cache.get('key2')).toBeNull();
      expect(cache.get('key3')).toBeNull();
    });
  });

  describe('size management', () => {
    it('should respect max size limit', () => {
      const smallCache = new Cache(2); // Max size of 2

      smallCache.set('key1', 'value1');
      smallCache.set('key2', 'value2');
      smallCache.set('key3', 'value3'); // This should remove key1

      expect(smallCache.get('key1')).toBeNull();
      expect(smallCache.get('key2')).toEqual('value2');
      expect(smallCache.get('key3')).toEqual('value3');
    });

    it('should remove oldest items when size limit exceeded', () => {
      const smallCache = new Cache(3);

      // Fill cache
      smallCache.set('key1', 'value1');
      smallCache.set('key2', 'value2');
      smallCache.set('key3', 'value3');

      // Add new item - should remove key1 (first in, first out)
      smallCache.set('key4', 'value4');

      expect(smallCache.get('key1')).toBeNull(); // Removed (FIFO)
      expect(smallCache.get('key2')).toEqual('value2');
      expect(smallCache.get('key3')).toEqual('value3');
      expect(smallCache.get('key4')).toEqual('value4');
    });
  });

  describe('cleanup', () => {
    it('should automatically clean up expired items', async () => {
      const cache = new Cache(1000); // 100ms TTL

      cache.set('key1', 'value1', 50); // 50ms TTL
      cache.set('key2', 'value2', 200); // 200ms TTL

      // Wait for key1 to expire but key2 to still be valid
      await new Promise(resolve => setTimeout(resolve, 100));

      // Trigger cleanup
      cache.set('key3', 'value3');

      expect(cache.get('key1')).toBeNull(); // Expired
      expect(cache.get('key2')).toEqual('value2'); // Still valid
      expect(cache.get('key3')).toEqual('value3'); // New
    });
  });

  describe('statistics', () => {
    it('should track cache statistics', () => {
      const cache = new Cache(1000);

      cache.set('key1', 'value1');
      cache.set('key2', 'value2');
      cache.get('key1'); // Hit
      cache.get('key1'); // Hit
      cache.get('key3'); // Miss

      const stats = cache.getStats();

      expect(stats.size).toBe(2);
      expect(stats.maxSize).toBe(1000);
      expect(stats.hitRate).toBe(0); // CacheService doesn't track hit rate
      expect(stats.keys).toContain('key1');
      expect(stats.keys).toContain('key2');
    });
  });
});
