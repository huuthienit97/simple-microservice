/**
 * Rate Limit Service for email sending
 */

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

export class RateLimitService {
  private emailCounts: Map<string, { hourly: number; daily: number; lastReset: Date }> = new Map();
  private config: RateLimitConfig;

  constructor(config: RateLimitConfig) {
    this.config = config;
  }

  /**
   * Check if email can be sent for given address
   */
  async checkRateLimit(email: string): Promise<boolean> {
    const result = await this.getRateLimitStatus(email);
    return result.allowed;
  }

  /**
   * Get rate limit status for email
   */
  async getRateLimitStatus(email: string): Promise<RateLimitResult> {
    const now = new Date();
    const usage = this.getUsageStats(email);

    // Check if we need to reset counters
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

  /**
   * Increment email counter for address
   */
  async incrementCounter(email: string): Promise<void> {
    const usage = this.getUsageStats(email);
    usage.emailsSent++;
    this.emailCounts.set(email, usage as any);
  }

  /**
   * Get usage statistics for email
   */
  getUsageStats(email: string): { emailsSent: number; lastReset: Date } {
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

  /**
   * Reset counters for email
   */
  resetCounters(email: string): void {
    this.emailCounts.set(email, {
      hourly: 0,
      daily: 0,
      lastReset: new Date()
    });
  }

  /**
   * Reset all counters
   */
  resetAllCounters(): void {
    this.emailCounts.clear();
  }

  /**
   * Get all usage statistics
   */
  getAllUsageStats(): Map<string, UsageStats> {
    const stats = new Map<string, UsageStats>();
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

  /**
   * Check if counters should be reset
   */
  private shouldResetCounters(lastReset: Date, now: Date): boolean {
    const timeDiff = now.getTime() - lastReset.getTime();
    return timeDiff >= this.config.windowMs;
  }

  /**
   * Get usage stats for email (internal)
   */

  /**
   * Update rate limit configuration
   */
  updateConfig(config: Partial<RateLimitConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Get current configuration
   */
  getConfig(): RateLimitConfig {
    return { ...this.config };
  }

  /**
   * Check if email is rate limited
   */
  isRateLimited(email: string): boolean {
    const usage = this.getUsageStats(email);
    const hourlyLimit = this.config.emailsPerHour;
    const dailyLimit = this.config.emailsPerDay;
    const maxAllowed = Math.min(hourlyLimit, dailyLimit);
    
    return usage.emailsSent >= maxAllowed;
  }

  /**
   * Get time until rate limit resets
   */
  getTimeUntilReset(email: string): number {
    const usage = this.getUsageStats(email);
    const now = new Date();
    const resetTime = new Date(usage.lastReset.getTime() + this.config.windowMs);
    
    return Math.max(0, resetTime.getTime() - now.getTime());
  }

  /**
   * Clean up old entries
   */
  cleanupOldEntries(maxAgeMs: number = 24 * 60 * 60 * 1000): void {
    const now = new Date();
    const cutoffTime = now.getTime() - maxAgeMs;

    for (const [email, usage] of this.emailCounts) {
      if (usage.lastReset.getTime() < cutoffTime) {
        this.emailCounts.delete(email);
      }
    }
  }

  /**
   * Get rate limit status for multiple emails
   */
  async getBulkRateLimitStatus(emails: string[]): Promise<Map<string, RateLimitResult>> {
    const results = new Map<string, RateLimitResult>();

    for (const email of emails) {
      const status = await this.getRateLimitStatus(email);
      results.set(email, status);
    }

    return results;
  }

  /**
   * Check if any email in the list is rate limited
   */
  async isAnyRateLimited(emails: string[]): Promise<boolean> {
    for (const email of emails) {
      if (this.isRateLimited(email)) {
        return true;
      }
    }
    return false;
  }

  /**
   * Get rate limit statistics
   */
  getRateLimitStats(): {
    totalEmails: number;
    rateLimitedEmails: number;
    averageUsage: number;
    topUsers: Array<{ email: string; usage: number }>;
  } {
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
