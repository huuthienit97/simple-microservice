export interface CacheItem {
    value: any;
    expires: number;
}
export declare class CacheService {
    private cache;
    private maxSize;
    private cleanupInterval;
    constructor(maxSize?: number);
    set(key: string, value: any, ttl?: number): void;
    get(key: string): any;
    delete(key: string): boolean;
    deletePattern(pattern: string): number;
    clear(): void;
    size(): number;
    keys(): string[];
    has(key: string): boolean;
    private cleanup;
    getStats(): {
        size: number;
        maxSize: number;
        hitRate: number;
        keys: string[];
    };
    destroy(): void;
}
export declare const cacheService: CacheService;
//# sourceMappingURL=cache.d.ts.map