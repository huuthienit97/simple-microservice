export interface Session {
    id: string;
    userId: string;
    token: string;
    expiresAt: Date;
    isActive: boolean;
    ipAddress?: string | null;
    userAgent?: string | null;
    createdAt: Date;
}
export interface SessionMetadata {
    ipAddress?: string;
    userAgent?: string;
    deviceInfo?: string;
    location?: string;
}
export interface CreateSessionData {
    userId: string;
    token: string;
    expiresAt: Date;
    metadata?: SessionMetadata;
}
export declare class SessionService {
    private readonly sessionTTL;
    private readonly maxSessionsPerUser;
    createSession(data: CreateSessionData): Promise<Session>;
    getSessionByToken(token: string): Promise<Session | null>;
    getActiveSessions(userId: string): Promise<Session[]>;
    revokeSession(sessionId: string): Promise<Session>;
    revokeSessionByToken(token: string): Promise<Session | null>;
    revokeAllUserSessions(userId: string): Promise<{
        count: number;
    }>;
    revokeAllUserSessionsExcept(userId: string, currentToken: string): Promise<{
        count: number;
    }>;
    isSessionValid(token: string): Promise<boolean>;
    extendSession(token: string, newExpiry: Date): Promise<Session | null>;
    getSessionMetadata(sessionId: string): Promise<SessionMetadata | null>;
    updateSessionMetadata(sessionId: string, metadata: SessionMetadata): Promise<Session | null>;
    cleanupExpiredSessions(): Promise<number>;
    private cleanupOldSessions;
    getSessionStats(userId: string): Promise<{
        totalSessions: number;
        activeSessions: number;
        expiredSessions: number;
    }>;
    generateSessionToken(): string;
    parseUserAgent(userAgent: string): {
        browser: string;
        os: string;
        device: string;
    };
    private extractBrowser;
    private extractOS;
    private extractDevice;
}
export declare const sessionService: SessionService;
//# sourceMappingURL=sessionService.d.ts.map