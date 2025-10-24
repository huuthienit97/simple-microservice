export interface RateLimitConfig {
    emailsPerHour: number;
    emailsPerDay: number;
    windowMs: number;
}
export interface RateLimitResult {
    allowed: boolean;
    remaining: number;
    resetTime: Date;
    retryAfter?: number;
}
export interface UsageStats {
    emailsSent: number;
    emailsRemaining: number;
    resetTime: Date;
    isLimited: boolean;
    hourly?: number;
    daily?: number;
    lastReset?: Date;
}
export declare class RateLimitService {
    private emailCounts;
    private config;
    constructor(config: RateLimitConfig);
    checkRateLimit(email: string): Promise<boolean>;
    getRateLimitStatus(email: string): Promise<RateLimitResult>;
    incrementCounter(email: string): Promise<void>;
    getUsageStats(email: string): {
        emailsSent: number;
        lastReset: Date;
    };
    resetCounters(email: string): void;
    resetAllCounters(): void;
    getAllUsageStats(): Map<string, UsageStats>;
    private shouldResetCounters;
    updateConfig(config: Partial<RateLimitConfig>): void;
    getConfig(): RateLimitConfig;
    isRateLimited(email: string): boolean;
    getTimeUntilReset(email: string): number;
    cleanupOldEntries(maxAgeMs?: number): void;
    getBulkRateLimitStatus(emails: string[]): Promise<Map<string, RateLimitResult>>;
    isAnyRateLimited(emails: string[]): Promise<boolean>;
    getRateLimitStats(): {
        totalEmails: number;
        rateLimitedEmails: number;
        averageUsage: number;
        topUsers: Array<{
            email: string;
            usage: number;
        }>;
    };
}
//# sourceMappingURL=rateLimitService.d.ts.map