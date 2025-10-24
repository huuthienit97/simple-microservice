"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sessionService = exports.SessionService = void 0;
const uuid_1 = require("uuid");
const authModel_1 = require("../models/authModel");
const cache_1 = require("../utils/cache");
class SessionService {
    constructor() {
        this.sessionTTL = 7 * 24 * 60 * 60 * 1000;
        this.maxSessionsPerUser = 10;
    }
    async createSession(data) {
        const session = await authModel_1.authModel.createSession({
            userId: data.userId,
            token: data.token,
            expiresAt: data.expiresAt,
            ipAddress: data.metadata?.ipAddress,
            userAgent: data.metadata?.userAgent,
        });
        await this.cleanupOldSessions(data.userId);
        return session;
    }
    async getSessionByToken(token) {
        const cacheKey = `session:${token}`;
        const cached = cache_1.cacheService.get(cacheKey);
        if (cached) {
            return cached;
        }
        const session = await authModel_1.authModel.findSessionByToken(token);
        if (session) {
            cache_1.cacheService.set(cacheKey, session, this.sessionTTL);
        }
        return session;
    }
    async getActiveSessions(userId) {
        const cacheKey = `sessions:user:${userId}`;
        const cached = cache_1.cacheService.get(cacheKey);
        if (cached) {
            return cached;
        }
        const sessions = await authModel_1.authModel.findActiveSessionsByUserId(userId);
        cache_1.cacheService.set(cacheKey, sessions, this.sessionTTL);
        return sessions;
    }
    async revokeSession(sessionId) {
        const session = await authModel_1.authModel.revokeSession(sessionId);
        cache_1.cacheService.delete(`session:${session.token}`);
        cache_1.cacheService.deletePattern(`sessions:user:${session.userId}`);
        return session;
    }
    async revokeSessionByToken(token) {
        const session = await authModel_1.authModel.findSessionByToken(token);
        if (!session) {
            return null;
        }
        return this.revokeSession(session.id);
    }
    async revokeAllUserSessions(userId) {
        const result = await authModel_1.authModel.revokeAllUserSessions(userId);
        cache_1.cacheService.deletePattern(`sessions:user:${userId}`);
        cache_1.cacheService.deletePattern(`session:`);
        return result;
    }
    async revokeAllUserSessionsExcept(userId, currentToken) {
        const sessions = await this.getActiveSessions(userId);
        let revokedCount = 0;
        for (const session of sessions) {
            if (session.token !== currentToken) {
                await this.revokeSession(session.id);
                revokedCount++;
            }
        }
        return { count: revokedCount };
    }
    async isSessionValid(token) {
        const session = await this.getSessionByToken(token);
        if (!session) {
            return false;
        }
        if (!session.isActive) {
            return false;
        }
        if (session.expiresAt < new Date()) {
            return false;
        }
        return true;
    }
    async extendSession(token, newExpiry) {
        const session = await this.getSessionByToken(token);
        if (!session) {
            return null;
        }
        const updatedSession = await authModel_1.authModel.updateUser(session.userId, {});
        cache_1.cacheService.delete(`session:${token}`);
        cache_1.cacheService.deletePattern(`sessions:user:${session.userId}`);
        return session;
    }
    async getSessionMetadata(sessionId) {
        const session = await authModel_1.authModel.findSessionByToken(sessionId);
        if (!session) {
            return null;
        }
        return {
            ipAddress: session.ipAddress || undefined,
            userAgent: session.userAgent || undefined,
        };
    }
    async updateSessionMetadata(sessionId, metadata) {
        const session = await authModel_1.authModel.findSessionByToken(sessionId);
        if (!session) {
            return null;
        }
        cache_1.cacheService.delete(`session:${sessionId}`);
        cache_1.cacheService.deletePattern(`sessions:user:${session.userId}`);
        return session;
    }
    async cleanupExpiredSessions() {
        const result = await authModel_1.authModel.deleteExpiredSessions();
        cache_1.cacheService.deletePattern('session:');
        cache_1.cacheService.deletePattern('sessions:user:');
        return result.count;
    }
    async cleanupOldSessions(userId) {
        const sessions = await this.getActiveSessions(userId);
        if (sessions.length > this.maxSessionsPerUser) {
            const sortedSessions = sessions.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
            const sessionsToRemove = sortedSessions.slice(0, sessions.length - this.maxSessionsPerUser);
            for (const session of sessionsToRemove) {
                await this.revokeSession(session.id);
            }
        }
    }
    async getSessionStats(userId) {
        const sessions = await this.getActiveSessions(userId);
        const now = new Date();
        const activeSessions = sessions.filter(s => s.isActive && s.expiresAt > now);
        const expiredSessions = sessions.filter(s => s.expiresAt <= now);
        return {
            totalSessions: sessions.length,
            activeSessions: activeSessions.length,
            expiredSessions: expiredSessions.length,
        };
    }
    generateSessionToken() {
        return (0, uuid_1.v4)();
    }
    parseUserAgent(userAgent) {
        const browser = this.extractBrowser(userAgent);
        const os = this.extractOS(userAgent);
        const device = this.extractDevice(userAgent);
        return { browser, os, device };
    }
    extractBrowser(userAgent) {
        if (userAgent.includes('Chrome'))
            return 'Chrome';
        if (userAgent.includes('Firefox'))
            return 'Firefox';
        if (userAgent.includes('Safari'))
            return 'Safari';
        if (userAgent.includes('Edge'))
            return 'Edge';
        return 'Unknown';
    }
    extractOS(userAgent) {
        if (userAgent.includes('Windows'))
            return 'Windows';
        if (userAgent.includes('Mac'))
            return 'macOS';
        if (userAgent.includes('Linux'))
            return 'Linux';
        if (userAgent.includes('Android'))
            return 'Android';
        if (userAgent.includes('iOS'))
            return 'iOS';
        return 'Unknown';
    }
    extractDevice(userAgent) {
        if (userAgent.includes('Mobile'))
            return 'Mobile';
        if (userAgent.includes('Tablet'))
            return 'Tablet';
        return 'Desktop';
    }
}
exports.SessionService = SessionService;
exports.sessionService = new SessionService();
//# sourceMappingURL=sessionService.js.map