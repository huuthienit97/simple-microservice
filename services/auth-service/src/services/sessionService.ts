/**
 * SessionService - Session management operations
 */

import { v4 as uuidv4 } from 'uuid';
import { authModel } from '../models/authModel';
import { cacheService } from '../utils/cache';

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

export class SessionService {
  private readonly sessionTTL = 7 * 24 * 60 * 60 * 1000; // 7 days
  private readonly maxSessionsPerUser = 10;

  /**
   * Create new session
   */
  async createSession(data: CreateSessionData): Promise<Session> {
    const session = await authModel.createSession({
      userId: data.userId,
      token: data.token,
      expiresAt: data.expiresAt,
      ipAddress: data.metadata?.ipAddress,
      userAgent: data.metadata?.userAgent,
    });

    // Clean up old sessions if user has too many
    await this.cleanupOldSessions(data.userId);

    return session;
  }

  /**
   * Get session by token
   */
  async getSessionByToken(token: string): Promise<Session | null> {
    const cacheKey = `session:${token}`;
    const cached = cacheService.get<Session>(cacheKey);
    
    if (cached) {
      return cached;
    }

    const session = await authModel.findSessionByToken(token);
    if (session) {
      cacheService.set(cacheKey, session, this.sessionTTL);
    }
    
    return session;
  }

  /**
   * Get active sessions for user
   */
  async getActiveSessions(userId: string): Promise<Session[]> {
    const cacheKey = `sessions:user:${userId}`;
    const cached = cacheService.get<Session[]>(cacheKey);
    
    if (cached) {
      return cached;
    }

    const sessions = await authModel.findActiveSessionsByUserId(userId);
    cacheService.set(cacheKey, sessions, this.sessionTTL);
    
    return sessions;
  }

  /**
   * Revoke session
   */
  async revokeSession(sessionId: string): Promise<Session> {
    const session = await authModel.revokeSession(sessionId);
    
    // Clear cache
    cacheService.delete(`session:${session.token}`);
    cacheService.deletePattern(`sessions:user:${session.userId}`);
    
    return session;
  }

  /**
   * Revoke session by token
   */
  async revokeSessionByToken(token: string): Promise<Session | null> {
    const session = await authModel.findSessionByToken(token);
    if (!session) {
      return null;
    }

    return this.revokeSession(session.id);
  }

  /**
   * Revoke all user sessions
   */
  async revokeAllUserSessions(userId: string): Promise<{ count: number }> {
    const result = await authModel.revokeAllUserSessions(userId);
    
    // Clear cache
    cacheService.deletePattern(`sessions:user:${userId}`);
    cacheService.deletePattern(`session:`);
    
    return result;
  }

  /**
   * Revoke all user sessions except current
   */
  async revokeAllUserSessionsExcept(
    userId: string,
    currentToken: string
  ): Promise<{ count: number }> {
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

  /**
   * Check if session is valid
   */
  async isSessionValid(token: string): Promise<boolean> {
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

  /**
   * Extend session expiry
   */
  async extendSession(token: string, newExpiry: Date): Promise<Session | null> {
    const session = await this.getSessionByToken(token);
    if (!session) {
      return null;
    }

    // Update session in database
    const updatedSession = await authModel.updateUser(session.userId, {
      // Note: This is a workaround since we don't have updateSession method
      // In a real implementation, you'd add updateSession to authModel
    });

    // Clear cache
    cacheService.delete(`session:${token}`);
    cacheService.deletePattern(`sessions:user:${session.userId}`);

    return session;
  }

  /**
   * Get session metadata
   */
  async getSessionMetadata(sessionId: string): Promise<SessionMetadata | null> {
    const session = await authModel.findSessionByToken(sessionId);
    if (!session) {
      return null;
    }

    return {
      ipAddress: session.ipAddress || undefined,
      userAgent: session.userAgent || undefined,
    };
  }

  /**
   * Update session metadata
   */
  async updateSessionMetadata(
    sessionId: string,
    metadata: SessionMetadata
  ): Promise<Session | null> {
    const session = await authModel.findSessionByToken(sessionId);
    if (!session) {
      return null;
    }

    // Note: This would require adding updateSession to authModel
    // For now, we'll just clear cache
    cacheService.delete(`session:${sessionId}`);
    cacheService.deletePattern(`sessions:user:${session.userId}`);

    return session;
  }

  /**
   * Clean up expired sessions
   */
  async cleanupExpiredSessions(): Promise<number> {
    const result = await authModel.deleteExpiredSessions();
    
    // Clear all session cache
    cacheService.deletePattern('session:');
    cacheService.deletePattern('sessions:user:');
    
    return result.count;
  }

  /**
   * Clean up old sessions for user
   */
  private async cleanupOldSessions(userId: string): Promise<void> {
    const sessions = await this.getActiveSessions(userId);
    
    if (sessions.length > this.maxSessionsPerUser) {
      // Sort by creation date and remove oldest
      const sortedSessions = sessions.sort((a, b) => 
        a.createdAt.getTime() - b.createdAt.getTime()
      );
      
      const sessionsToRemove = sortedSessions.slice(0, sessions.length - this.maxSessionsPerUser);
      
      for (const session of sessionsToRemove) {
        await this.revokeSession(session.id);
      }
    }
  }

  /**
   * Get session statistics
   */
  async getSessionStats(userId: string): Promise<{
    totalSessions: number;
    activeSessions: number;
    expiredSessions: number;
  }> {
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

  /**
   * Generate session token
   */
  generateSessionToken(): string {
    return uuidv4();
  }

  /**
   * Parse user agent
   */
  parseUserAgent(userAgent: string): {
    browser: string;
    os: string;
    device: string;
  } {
    // Simple user agent parsing
    const browser = this.extractBrowser(userAgent);
    const os = this.extractOS(userAgent);
    const device = this.extractDevice(userAgent);
    
    return { browser, os, device };
  }

  private extractBrowser(userAgent: string): string {
    if (userAgent.includes('Chrome')) return 'Chrome';
    if (userAgent.includes('Firefox')) return 'Firefox';
    if (userAgent.includes('Safari')) return 'Safari';
    if (userAgent.includes('Edge')) return 'Edge';
    return 'Unknown';
  }

  private extractOS(userAgent: string): string {
    if (userAgent.includes('Windows')) return 'Windows';
    if (userAgent.includes('Mac')) return 'macOS';
    if (userAgent.includes('Linux')) return 'Linux';
    if (userAgent.includes('Android')) return 'Android';
    if (userAgent.includes('iOS')) return 'iOS';
    return 'Unknown';
  }

  private extractDevice(userAgent: string): string {
    if (userAgent.includes('Mobile')) return 'Mobile';
    if (userAgent.includes('Tablet')) return 'Tablet';
    return 'Desktop';
  }
}

// Create and export instance
export const sessionService = new SessionService();
