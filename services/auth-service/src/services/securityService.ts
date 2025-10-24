/**
 * SecurityService - Security operations including rate limiting and brute force protection
 */

import { authModel } from '../models/authModel';
import { cacheService } from '../utils/cache';

export interface RateLimitInfo {
  isAllowed: boolean;
  remainingAttempts: number;
  resetTime: Date;
  retryAfter?: number;
}

export interface SecurityEvent {
  type: 'LOGIN_ATTEMPT' | 'PASSWORD_RESET' | 'TOKEN_REFRESH' | 'SUSPICIOUS_ACTIVITY';
  userId?: string;
  ipAddress: string;
  userAgent?: string;
  success: boolean;
  timestamp: Date;
  metadata?: Record<string, any>;
}

export class SecurityService {
  private readonly rateLimitWindow: number;
  private readonly maxLoginAttempts: number;
  private readonly lockoutDuration: number;
  private readonly maxPasswordResetAttempts: number;
  private readonly passwordResetWindow: number;
  private readonly maxTokenRefreshAttempts: number;
  private readonly tokenRefreshWindow: number;

  constructor() {
    this.rateLimitWindow = parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'); // 15 minutes
    this.maxLoginAttempts = parseInt(process.env.RATE_LIMIT_MAX_ATTEMPTS || '5');
    this.lockoutDuration = parseInt(process.env.LOCKOUT_DURATION_MS || '1800000'); // 30 minutes
    this.maxPasswordResetAttempts = 3;
    this.passwordResetWindow = 60 * 60 * 1000; // 1 hour
    this.maxTokenRefreshAttempts = 10;
    this.tokenRefreshWindow = 60 * 60 * 1000; // 1 hour
  }

  /**
   * Check rate limit for login attempts
   */
  async checkLoginRateLimit(identifier: string): Promise<RateLimitInfo> {
    const cacheKey = `rate_limit:login:${identifier}`;
    const attempts = cacheService.get<number>(cacheKey) || 0;
    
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

  /**
   * Record login attempt
   */
  async recordLoginAttempt(identifier: string, success: boolean): Promise<void> {
    const cacheKey = `rate_limit:login:${identifier}`;
    
    if (success) {
      // Reset on successful login
      cacheService.delete(cacheKey);
    } else {
      // Increment failed attempts
      const attempts = cacheService.get<number>(cacheKey) || 0;
      cacheService.set(cacheKey, attempts + 1, this.rateLimitWindow);
    }
  }

  /**
   * Check rate limit for password reset
   */
  async checkPasswordResetRateLimit(email: string): Promise<RateLimitInfo> {
    const cacheKey = `rate_limit:password_reset:${email}`;
    const attempts = cacheService.get<number>(cacheKey) || 0;
    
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

  /**
   * Record password reset attempt
   */
  async recordPasswordResetAttempt(email: string): Promise<void> {
    const cacheKey = `rate_limit:password_reset:${email}`;
    const attempts = cacheService.get<number>(cacheKey) || 0;
    cacheService.set(cacheKey, attempts + 1, this.passwordResetWindow);
  }

  /**
   * Check rate limit for token refresh
   */
  async checkTokenRefreshRateLimit(token: string): Promise<RateLimitInfo> {
    const cacheKey = `rate_limit:token_refresh:${token}`;
    const attempts = cacheService.get<number>(cacheKey) || 0;
    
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

  /**
   * Record token refresh attempt
   */
  async recordTokenRefreshAttempt(token: string): Promise<void> {
    const cacheKey = `rate_limit:token_refresh:${token}`;
    const attempts = cacheService.get<number>(cacheKey) || 0;
    cacheService.set(cacheKey, attempts + 1, this.tokenRefreshWindow);
  }

  /**
   * Check if user account is locked
   */
  async isAccountLocked(userId: string): Promise<boolean> {
    return authModel.isUserLocked(userId);
  }

  /**
   * Increment login attempts for user
   */
  async incrementLoginAttempts(userId: string): Promise<void> {
    await authModel.incrementLoginAttempts(userId);
  }

  /**
   * Reset login attempts for user
   */
  async resetLoginAttempts(userId: string): Promise<void> {
    await authModel.resetLoginAttempts(userId);
  }

  /**
   * Lock user account
   */
  async lockAccount(userId: string): Promise<void> {
    const lockedUntil = new Date(Date.now() + this.lockoutDuration);
    await authModel.lockUser(userId, lockedUntil);
  }

  /**
   * Unlock user account
   */
  async unlockAccount(userId: string): Promise<void> {
    await authModel.unlockUser(userId);
  }

  /**
   * Check if user should be locked
   */
  async shouldLockAccount(userId: string): Promise<boolean> {
    const attempts = await authModel.getUserLoginAttempts(userId);
    return attempts >= this.maxLoginAttempts;
  }

  /**
   * Get user login attempts
   */
  async getUserLoginAttempts(userId: string): Promise<number> {
    return authModel.getUserLoginAttempts(userId);
  }

  /**
   * Log security event
   */
  async logSecurityEvent(event: SecurityEvent): Promise<void> {
    const logKey = `security_event:${event.type}:${event.ipAddress}:${Date.now()}`;
    cacheService.set(logKey, event, 24 * 60 * 60 * 1000); // Keep for 24 hours
    
    console.log(`🔒 Security Event: ${event.type}`, {
      userId: event.userId,
      ipAddress: event.ipAddress,
      success: event.success,
      timestamp: event.timestamp,
    });
  }

  /**
   * Detect suspicious activity
   */
  async detectSuspiciousActivity(
    ipAddress: string,
    userAgent?: string
  ): Promise<boolean> {
    const cacheKey = `suspicious:${ipAddress}`;
    const events = cacheService.get<SecurityEvent[]>(cacheKey) || [];
    
    // Check for multiple failed attempts from same IP
    const recentEvents = events.filter(event => 
      event.timestamp > new Date(Date.now() - 60 * 60 * 1000) // Last hour
    );
    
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

  /**
   * Block IP address
   */
  async blockIPAddress(ipAddress: string, duration: number = 24 * 60 * 60 * 1000): Promise<void> {
    const cacheKey = `blocked_ip:${ipAddress}`;
    cacheService.set(cacheKey, true, duration);
    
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

  /**
   * Check if IP is blocked
   */
  async isIPBlocked(ipAddress: string): Promise<boolean> {
    const cacheKey = `blocked_ip:${ipAddress}`;
    return cacheService.has(cacheKey);
  }

  /**
   * Unblock IP address
   */
  async unblockIPAddress(ipAddress: string): Promise<void> {
    const cacheKey = `blocked_ip:${ipAddress}`;
    cacheService.delete(cacheKey);
  }

  /**
   * Get security statistics
   */
  async getSecurityStats(): Promise<{
    blockedIPs: number;
    activeRateLimits: number;
    recentEvents: number;
  }> {
    const stats = cacheService.getStats();
    const blockedIPs = stats.keys.filter(key => key.startsWith('blocked_ip:')).length;
    const activeRateLimits = stats.keys.filter(key => key.startsWith('rate_limit:')).length;
    const recentEvents = stats.keys.filter(key => key.startsWith('security_event:')).length;
    
    return {
      blockedIPs,
      activeRateLimits,
      recentEvents,
    };
  }

  /**
   * Clean up expired rate limits
   */
  async cleanupExpiredRateLimits(): Promise<void> {
    // This would be called periodically to clean up expired rate limit entries
    // The cache service handles TTL automatically, but we can force cleanup
    cacheService.deletePattern('rate_limit:');
  }

  /**
   * Generate security report
   */
  async generateSecurityReport(): Promise<{
    totalEvents: number;
    failedLogins: number;
    blockedIPs: number;
    activeRateLimits: number;
    suspiciousActivity: number;
  }> {
    const stats = cacheService.getStats();
    const eventKeys = stats.keys.filter(key => key.startsWith('security_event:'));
    
    let failedLogins = 0;
    let suspiciousActivity = 0;
    
    for (const key of eventKeys) {
      const event = cacheService.get<SecurityEvent>(key);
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

// Create and export instance
export const securityService = new SecurityService();
