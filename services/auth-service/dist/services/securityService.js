"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.securityService = exports.SecurityService = void 0;
const authModel_1 = require("../models/authModel");
const cache_1 = require("../utils/cache");
class SecurityService {
    constructor() {
        this.rateLimitWindow = parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000');
        this.maxLoginAttempts = parseInt(process.env.RATE_LIMIT_MAX_ATTEMPTS || '5');
        this.lockoutDuration = parseInt(process.env.LOCKOUT_DURATION_MS || '1800000');
        this.maxPasswordResetAttempts = 3;
        this.passwordResetWindow = 60 * 60 * 1000;
        this.maxTokenRefreshAttempts = 10;
        this.tokenRefreshWindow = 60 * 60 * 1000;
    }
    async checkLoginRateLimit(identifier) {
        const cacheKey = `rate_limit:login:${identifier}`;
        const attempts = cache_1.cacheService.get(cacheKey) || 0;
        const isAllowed = attempts < this.maxLoginAttempts;
        const remainingAttempts = Math.max(0, this.maxLoginAttempts - attempts);
        if (!isAllowed) {
            const resetTime = new Date(Date.now() + this.rateLimitWindow);
            const retryAfter = Math.ceil(this.rateLimitWindow / 1000);
            return {
                isAllowed: false,
                remainingAttempts: 0,
                resetTime,
                retryAfter,
            };
        }
        return {
            isAllowed: true,
            remainingAttempts,
            resetTime: new Date(Date.now() + this.rateLimitWindow),
        };
    }
    async recordLoginAttempt(identifier, success) {
        const cacheKey = `rate_limit:login:${identifier}`;
        if (success) {
            cache_1.cacheService.delete(cacheKey);
        }
        else {
            const attempts = cache_1.cacheService.get(cacheKey) || 0;
            cache_1.cacheService.set(cacheKey, attempts + 1, this.rateLimitWindow);
        }
    }
    async checkPasswordResetRateLimit(email) {
        const cacheKey = `rate_limit:password_reset:${email}`;
        const attempts = cache_1.cacheService.get(cacheKey) || 0;
        const isAllowed = attempts < this.maxPasswordResetAttempts;
        const remainingAttempts = Math.max(0, this.maxPasswordResetAttempts - attempts);
        if (!isAllowed) {
            const resetTime = new Date(Date.now() + this.passwordResetWindow);
            const retryAfter = Math.ceil(this.passwordResetWindow / 1000);
            return {
                isAllowed: false,
                remainingAttempts: 0,
                resetTime,
                retryAfter,
            };
        }
        return {
            isAllowed: true,
            remainingAttempts,
            resetTime: new Date(Date.now() + this.passwordResetWindow),
        };
    }
    async recordPasswordResetAttempt(email) {
        const cacheKey = `rate_limit:password_reset:${email}`;
        const attempts = cache_1.cacheService.get(cacheKey) || 0;
        cache_1.cacheService.set(cacheKey, attempts + 1, this.passwordResetWindow);
    }
    async checkTokenRefreshRateLimit(token) {
        const cacheKey = `rate_limit:token_refresh:${token}`;
        const attempts = cache_1.cacheService.get(cacheKey) || 0;
        const isAllowed = attempts < this.maxTokenRefreshAttempts;
        const remainingAttempts = Math.max(0, this.maxTokenRefreshAttempts - attempts);
        if (!isAllowed) {
            const resetTime = new Date(Date.now() + this.tokenRefreshWindow);
            const retryAfter = Math.ceil(this.tokenRefreshWindow / 1000);
            return {
                isAllowed: false,
                remainingAttempts: 0,
                resetTime,
                retryAfter,
            };
        }
        return {
            isAllowed: true,
            remainingAttempts,
            resetTime: new Date(Date.now() + this.tokenRefreshWindow),
        };
    }
    async recordTokenRefreshAttempt(token) {
        const cacheKey = `rate_limit:token_refresh:${token}`;
        const attempts = cache_1.cacheService.get(cacheKey) || 0;
        cache_1.cacheService.set(cacheKey, attempts + 1, this.tokenRefreshWindow);
    }
    async isAccountLocked(userId) {
        return authModel_1.authModel.isUserLocked(userId);
    }
    async incrementLoginAttempts(userId) {
        await authModel_1.authModel.incrementLoginAttempts(userId);
    }
    async resetLoginAttempts(userId) {
        await authModel_1.authModel.resetLoginAttempts(userId);
    }
    async lockAccount(userId) {
        const lockedUntil = new Date(Date.now() + this.lockoutDuration);
        await authModel_1.authModel.lockUser(userId, lockedUntil);
    }
    async unlockAccount(userId) {
        await authModel_1.authModel.unlockUser(userId);
    }
    async shouldLockAccount(userId) {
        const attempts = await authModel_1.authModel.getUserLoginAttempts(userId);
        return attempts >= this.maxLoginAttempts;
    }
    async getUserLoginAttempts(userId) {
        return authModel_1.authModel.getUserLoginAttempts(userId);
    }
    async logSecurityEvent(event) {
        const logKey = `security_event:${event.type}:${event.ipAddress}:${Date.now()}`;
        cache_1.cacheService.set(logKey, event, 24 * 60 * 60 * 1000);
        console.log(`🔒 Security Event: ${event.type}`, {
            userId: event.userId,
            ipAddress: event.ipAddress,
            success: event.success,
            timestamp: event.timestamp,
        });
    }
    async detectSuspiciousActivity(ipAddress, userAgent) {
        const cacheKey = `suspicious:${ipAddress}`;
        const events = cache_1.cacheService.get(cacheKey) || [];
        const recentEvents = events.filter(event => event.timestamp > new Date(Date.now() - 60 * 60 * 1000));
        const failedAttempts = recentEvents.filter(event => !event.success);
        if (failedAttempts.length >= 10) {
            await this.logSecurityEvent({
                type: 'SUSPICIOUS_ACTIVITY',
                ipAddress,
                userAgent,
                success: false,
                timestamp: new Date(),
                metadata: {
                    reason: 'Multiple failed attempts',
                    count: failedAttempts.length,
                },
            });
            return true;
        }
        return false;
    }
    async blockIPAddress(ipAddress, duration = 24 * 60 * 60 * 1000) {
        const cacheKey = `blocked_ip:${ipAddress}`;
        cache_1.cacheService.set(cacheKey, true, duration);
        await this.logSecurityEvent({
            type: 'SUSPICIOUS_ACTIVITY',
            ipAddress,
            success: false,
            timestamp: new Date(),
            metadata: {
                reason: 'IP blocked',
                duration,
            },
        });
    }
    async isIPBlocked(ipAddress) {
        const cacheKey = `blocked_ip:${ipAddress}`;
        return cache_1.cacheService.has(cacheKey);
    }
    async unblockIPAddress(ipAddress) {
        const cacheKey = `blocked_ip:${ipAddress}`;
        cache_1.cacheService.delete(cacheKey);
    }
    async getSecurityStats() {
        const stats = cache_1.cacheService.getStats();
        const blockedIPs = stats.keys.filter(key => key.startsWith('blocked_ip:')).length;
        const activeRateLimits = stats.keys.filter(key => key.startsWith('rate_limit:')).length;
        const recentEvents = stats.keys.filter(key => key.startsWith('security_event:')).length;
        return {
            blockedIPs,
            activeRateLimits,
            recentEvents,
        };
    }
    async cleanupExpiredRateLimits() {
        cache_1.cacheService.deletePattern('rate_limit:');
    }
    async generateSecurityReport() {
        const stats = cache_1.cacheService.getStats();
        const eventKeys = stats.keys.filter(key => key.startsWith('security_event:'));
        let failedLogins = 0;
        let suspiciousActivity = 0;
        for (const key of eventKeys) {
            const event = cache_1.cacheService.get(key);
            if (event) {
                if (event.type === 'LOGIN_ATTEMPT' && !event.success) {
                    failedLogins++;
                }
                if (event.type === 'SUSPICIOUS_ACTIVITY') {
                    suspiciousActivity++;
                }
            }
        }
        return {
            totalEvents: eventKeys.length,
            failedLogins,
            blockedIPs: stats.keys.filter(key => key.startsWith('blocked_ip:')).length,
            activeRateLimits: stats.keys.filter(key => key.startsWith('rate_limit:')).length,
            suspiciousActivity,
        };
    }
}
exports.SecurityService = SecurityService;
exports.securityService = new SecurityService();
//# sourceMappingURL=securityService.js.map