"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RateLimitService = void 0;
class RateLimitService {
    constructor(config) {
        this.emailCounts = new Map();
        this.config = config;
    }
    async checkRateLimit(email) {
        const result = await this.getRateLimitStatus(email);
        return result.allowed;
    }
    async getRateLimitStatus(email) {
        const now = new Date();
        const usage = this.getUsageStats(email);
        if (this.shouldResetCounters(usage.lastReset, now)) {
            this.resetCounters(email);
            usage.emailsSent = 0;
            usage.lastReset = now;
        }
        const hourlyLimit = this.config.emailsPerHour;
        const dailyLimit = this.config.emailsPerDay;
        const isHourlyLimited = usage.emailsSent >= hourlyLimit;
        const isDailyLimited = usage.emailsSent >= dailyLimit;
        if (isHourlyLimited || isDailyLimited) {
            const resetTime = new Date(usage.lastReset.getTime() + this.config.windowMs);
            const retryAfter = Math.ceil((resetTime.getTime() - now.getTime()) / 1000);
            return {
                allowed: false,
                remaining: 0,
                resetTime,
                retryAfter: Math.max(0, retryAfter)
            };
        }
        const remaining = Math.min(hourlyLimit, dailyLimit) - usage.emailsSent;
        const resetTime = new Date(usage.lastReset.getTime() + this.config.windowMs);
        return {
            allowed: true,
            remaining,
            resetTime
        };
    }
    async incrementCounter(email) {
        const usage = this.getUsageStats(email);
        usage.emailsSent++;
        this.emailCounts.set(email, usage);
    }
    getUsageStats(email) {
        const usage = this.getUsageStats(email);
        const now = new Date();
        if (this.shouldResetCounters(usage.lastReset, now)) {
            this.resetCounters(email);
            usage.emailsSent = 0;
            usage.lastReset = now;
        }
        return {
            emailsSent: usage.emailsSent,
            lastReset: usage.lastReset
        };
    }
    resetCounters(email) {
        this.emailCounts.set(email, {
            hourly: 0,
            daily: 0,
            lastReset: new Date()
        });
    }
    resetAllCounters() {
        this.emailCounts.clear();
    }
    getAllUsageStats() {
        const stats = new Map();
        const now = new Date();
        for (const [email, usage] of this.emailCounts) {
            if (this.shouldResetCounters(usage.lastReset, now)) {
                this.resetCounters(email);
                usage.hourly = 0;
                usage.daily = 0;
                usage.lastReset = now;
            }
            const hourlyLimit = this.config.emailsPerHour;
            const dailyLimit = this.config.emailsPerDay;
            const maxAllowed = Math.min(hourlyLimit, dailyLimit);
            const remaining = Math.max(0, maxAllowed - usage.hourly);
            const resetTime = new Date(usage.lastReset.getTime() + this.config.windowMs);
            stats.set(email, {
                emailsSent: usage.hourly,
                emailsRemaining: remaining,
                resetTime,
                isLimited: usage.hourly >= maxAllowed
            });
        }
        return stats;
    }
    shouldResetCounters(lastReset, now) {
        const timeDiff = now.getTime() - lastReset.getTime();
        return timeDiff >= this.config.windowMs;
    }
    updateConfig(config) {
        this.config = { ...this.config, ...config };
    }
    getConfig() {
        return { ...this.config };
    }
    isRateLimited(email) {
        const usage = this.getUsageStats(email);
        const hourlyLimit = this.config.emailsPerHour;
        const dailyLimit = this.config.emailsPerDay;
        const maxAllowed = Math.min(hourlyLimit, dailyLimit);
        return usage.emailsSent >= maxAllowed;
    }
    getTimeUntilReset(email) {
        const usage = this.getUsageStats(email);
        const now = new Date();
        const resetTime = new Date(usage.lastReset.getTime() + this.config.windowMs);
        return Math.max(0, resetTime.getTime() - now.getTime());
    }
    cleanupOldEntries(maxAgeMs = 24 * 60 * 60 * 1000) {
        const now = new Date();
        const cutoffTime = now.getTime() - maxAgeMs;
        for (const [email, usage] of this.emailCounts) {
            if (usage.lastReset.getTime() < cutoffTime) {
                this.emailCounts.delete(email);
            }
        }
    }
    async getBulkRateLimitStatus(emails) {
        const results = new Map();
        for (const email of emails) {
            const status = await this.getRateLimitStatus(email);
            results.set(email, status);
        }
        return results;
    }
    async isAnyRateLimited(emails) {
        for (const email of emails) {
            if (this.isRateLimited(email)) {
                return true;
            }
        }
        return false;
    }
    getRateLimitStats() {
        const allStats = this.getAllUsageStats();
        const totalEmails = Array.from(allStats.values()).reduce((sum, stats) => sum + stats.emailsSent, 0);
        const rateLimitedEmails = Array.from(allStats.values()).filter(stats => stats.isLimited).length;
        const averageUsage = allStats.size > 0 ? totalEmails / allStats.size : 0;
        const topUsers = Array.from(allStats.entries())
            .map(([email, stats]) => ({ email, usage: stats.emailsSent }))
            .sort((a, b) => b.usage - a.usage)
            .slice(0, 10);
        return {
            totalEmails,
            rateLimitedEmails,
            averageUsage,
            topUsers
        };
    }
}
exports.RateLimitService = RateLimitService;
//# sourceMappingURL=rateLimitService.js.map