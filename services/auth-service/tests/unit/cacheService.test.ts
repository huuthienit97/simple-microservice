/**
 * Unit tests for CacheService
 */

import { CacheService } from '../../src/utils/cache';

describe('CacheService', () => {
  let cache: CacheService;

  beforeEach(() => {
    cache = new CacheService(1000, 1000); // 1 second TTL for testing
  });

  afterEach(() => {
    cache.clear();
  });

  describe('set and get', () => {
    it('should set and get value', () => {
      cache.set('key1', 'value1');
      expect(cache.get('key1')).toBe('value1');
    });

    it('should return null for non-existent key', () => {
      expect(cache.get('nonexistent')).toBeNull();
    });

    it('should overwrite existing value', () => {
      cache.set('key1', 'value1');
      cache.set('key1', 'value2');
      expect(cache.get('key1')).toBe('value2');
    });
  });

  describe('TTL', () => {
    it('should expire after TTL', async () => {
      cache.set('key1', 'value1', 100); // 100ms TTL
      
      expect(cache.get('key1')).toBe('value1');
      
      await new Promise(resolve => setTimeout(resolve, 150));
      
      expect(cache.get('key1')).toBeNull();
    });

    it('should use default TTL when not specified', () => {
      cache.set('key1', 'value1');
      expect(cache.get('key1')).toBe('value1');
    });
  });

  describe('delete', () => {
    it('should delete existing key', () => {
      cache.set('key1', 'value1');
      expect(cache.delete('key1')).toBe(true);
      expect(cache.get('key1')).toBeNull();
    });

    it('should return false for non-existent key', () => {
      expect(cache.delete('nonexistent')).toBe(false);
    });
  });

  describe('has', () => {
    it('should return true for existing key', () => {
      cache.set('key1', 'value1');
      expect(cache.has('key1')).toBe(true);
    });

    it('should return false for non-existent key', () => {
      expect(cache.has('nonexistent')).toBe(false);
    });

    it('should return false for expired key', async () => {
      cache.set('key1', 'value1', 100);
      
      expect(cache.has('key1')).toBe(true);
      
      await new Promise(resolve => setTimeout(resolve, 150));
      
      expect(cache.has('key1')).toBe(false);
    });
  });

  describe('deletePattern', () => {
    it('should delete keys matching pattern', () => {
      cache.set('user:1', 'value1');
      cache.set('user:2', 'value2');
      cache.set('session:1', 'value3');
      
      const deletedCount = cache.deletePattern('user:.*');
      
      expect(deletedCount).toBe(2);
      expect(cache.get('user:1')).toBeNull();
      expect(cache.get('user:2')).toBeNull();
      expect(cache.get('session:1')).toBe('value3');
    });

    it('should return 0 when no keys match pattern', () => {
      cache.set('user:1', 'value1');
      
      const deletedCount = cache.deletePattern('session:.*');
      
      expect(deletedCount).toBe(0);
      expect(cache.get('user:1')).toBe('value1');
    });
  });

  describe('clear', () => {
    it('should clear all keys', () => {
      cache.set('key1', 'value1');
      cache.set('key2', 'value2');
      
      cache.clear();
      
      expect(cache.get('key1')).toBeNull();
      expect(cache.get('key2')).toBeNull();
    });
  });

  describe('maxSize', () => {
    it('should remove oldest items when size limit exceeded', () => {
      const smallCache = new CacheService(3);

      // Fill cache
      smallCache.set('key1', 'value1');
      smallCache.set('key2', 'value2');
      smallCache.set('key3', 'value3');

      // Add new item - should remove key1 (first in, first out)
      smallCache.set('key4', 'value4');

      expect(smallCache.get('key1')).toBeNull(); // Removed (FIFO)
      expect(smallCache.get('key2')).toBe('value2');
      expect(smallCache.get('key3')).toBe('value3');
      expect(smallCache.get('key4')).toBe('value4');
    });
  });

  describe('getStats', () => {
    it('should return correct statistics', () => {
      cache.set('key1', 'value1');
      cache.set('key2', 'value2');
      
      const stats = cache.getStats();
      
      expect(stats.size).toBe(2);
      expect(stats.maxSize).toBe(1000);
      expect(stats.keys).toContain('key1');
      expect(stats.keys).toContain('key2');
    });

    it('should clean expired entries when getting stats', async () => {
      cache.set('key1', 'value1', 100);
      cache.set('key2', 'value2');
      
      await new Promise(resolve => setTimeout(resolve, 150));
      
      const stats = cache.getStats();
      
      expect(stats.size).toBe(1);
      expect(stats.keys).toContain('key2');
      expect(stats.keys).not.toContain('key1');
    });
  });

  describe('extendTTL', () => {
    it('should extend TTL for existing key', () => {
      cache.set('key1', 'value1', 1000);
      
      const result = cache.extendTTL('key1', 2000);
      
      expect(result).toBe(true);
      expect(cache.get('key1')).toBe('value1');
    });

    it('should return false for non-existent key', () => {
      const result = cache.extendTTL('nonexistent', 2000);
      
      expect(result).toBe(false);
    });
  });
});
