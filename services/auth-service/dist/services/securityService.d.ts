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
export declare class SecurityService {
    private readonly rateLimitWindow;
    private readonly maxLoginAttempts;
    private readonly lockoutDuration;
    private readonly maxPasswordResetAttempts;
    private readonly passwordResetWindow;
    private readonly maxTokenRefreshAttempts;
    private readonly tokenRefreshWindow;
    constructor();
    checkLoginRateLimit(identifier: string): Promise<RateLimitInfo>;
    recordLoginAttempt(identifier: string, success: boolean): Promise<void>;
    checkPasswordResetRateLimit(email: string): Promise<RateLimitInfo>;
    recordPasswordResetAttempt(email: string): Promise<void>;
    checkTokenRefreshRateLimit(token: string): Promise<RateLimitInfo>;
    recordTokenRefreshAttempt(token: string): Promise<void>;
    isAccountLocked(userId: string): Promise<boolean>;
    incrementLoginAttempts(userId: string): Promise<void>;
    resetLoginAttempts(userId: string): Promise<void>;
    lockAccount(userId: string): Promise<void>;
    unlockAccount(userId: string): Promise<void>;
    shouldLockAccount(userId: string): Promise<boolean>;
    getUserLoginAttempts(userId: string): Promise<number>;
    logSecurityEvent(event: SecurityEvent): Promise<void>;
    detectSuspiciousActivity(ipAddress: string, userAgent?: string): Promise<boolean>;
    blockIPAddress(ipAddress: string, duration?: number): Promise<void>;
    isIPBlocked(ipAddress: string): Promise<boolean>;
    unblockIPAddress(ipAddress: string): Promise<void>;
    getSecurityStats(): Promise<{
        blockedIPs: number;
        activeRateLimits: number;
        recentEvents: number;
    }>;
    cleanupExpiredRateLimits(): Promise<void>;
    generateSecurityReport(): Promise<{
        totalEvents: number;
        failedLogins: number;
        blockedIPs: number;
        activeRateLimits: number;
        suspiciousActivity: number;
    }>;
}
export declare const securityService: SecurityService;
//# sourceMappingURL=securityService.d.ts.map