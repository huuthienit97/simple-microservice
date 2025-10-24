export declare class CacheService {
    private cache;
    private maxSize;
    private defaultTTL;
    constructor(maxSize?: number, defaultTTL?: number);
    set<T>(key: string, value: T, ttl?: number): void;
    get<T>(key: string): T | null;
    delete(key: string): boolean;
    deletePattern(pattern: string): number;
    has(key: string): boolean;
    clear(): void;
    getStats(): {
        size: number;
        maxSize: number;
        keys: string[];
    };
    private cleanExpired;
    extendTTL(key: string, ttl: number): boolean;
}
export declare const cacheService: CacheService;
export { CacheService as Cache };
//# sourceMappingURL=cache.d.ts.map