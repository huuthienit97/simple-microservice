"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Cache = exports.cacheService = exports.CacheService = void 0;
class CacheService {
    constructor(maxSize = 10000, defaultTTL = 300000) {
        this.cache = new Map();
        this.maxSize = maxSize;
        this.defaultTTL = defaultTTL;
    }
    set(key, value, ttl) {
        const expires = Date.now() + (ttl || this.defaultTTL);
        if (this.cache.size >= this.maxSize) {
            const firstKey = this.cache.keys().next().value;
            this.cache.delete(firstKey);
        }
        this.cache.set(key, { value, expires });
    }
    get(key) {
        const item = this.cache.get(key);
        if (!item) {
            return null;
        }
        if (Date.now() > item.expires) {
            this.cache.delete(key);
            return null;
        }
        return item.value;
    }
    delete(key) {
        return this.cache.delete(key);
    }
    deletePattern(pattern) {
        let deletedCount = 0;
        const regex = new RegExp(pattern);
        for (const key of this.cache.keys()) {
            if (regex.test(key)) {
                this.cache.delete(key);
                deletedCount++;
            }
        }
        return deletedCount;
    }
    has(key) {
        const item = this.cache.get(key);
        if (!item) {
            return false;
        }
        if (Date.now() > item.expires) {
            this.cache.delete(key);
            return false;
        }
        return true;
    }
    clear() {
        this.cache.clear();
    }
    getStats() {
        this.cleanExpired();
        return {
            size: this.cache.size,
            maxSize: this.maxSize,
            keys: Array.from(this.cache.keys()),
        };
    }
    cleanExpired() {
        const now = Date.now();
        for (const [key, item] of this.cache.entries()) {
            if (now > item.expires) {
                this.cache.delete(key);
            }
        }
    }
    extendTTL(key, ttl) {
        const item = this.cache.get(key);
        if (!item) {
            return false;
        }
        item.expires = Date.now() + ttl;
        return true;
    }
}
exports.CacheService = CacheService;
exports.Cache = CacheService;
exports.cacheService = new CacheService();
//# sourceMappingURL=cache.js.map