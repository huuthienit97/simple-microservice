/**
 * TokenService - JWT token operations and management
 */

import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { authModel } from '../models/authModel';
import { cacheService } from '../utils/cache';

export interface TokenPayload {
  userId: string;
  email: string;
  role?: string;
  permissions?: string[];
  iat?: number;
  exp?: number;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export class TokenService {
  private readonly jwtSecret: string;
  private readonly accessTokenExpiry: string;
  private readonly refreshTokenExpiry: string;

  constructor() {
    this.jwtSecret = process.env.JWT_SECRET || '';
    this.accessTokenExpiry = process.env.JWT_ACCESS_EXPIRES_IN || '15m';
    this.refreshTokenExpiry = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

    if (!this.jwtSecret) {
      throw new Error('JWT_SECRET is required');
    }
  }

  /**
   * Generate access token
   */
  async generateAccessToken(payload: Omit<TokenPayload, 'iat' | 'exp'>): Promise<string> {
    const tokenPayload: TokenPayload = {
      ...payload,
      iat: Math.floor(Date.now() / 1000),
    };

    return jwt.sign(tokenPayload, this.jwtSecret, {
      expiresIn: this.accessTokenExpiry,
      issuer: 'auth-service',
      audience: 'microservice-simple',
    } as jwt.SignOptions);
  }

  /**
   * Generate refresh token
   */
  async generateRefreshToken(userId: string): Promise<string> {
    const tokenId = uuidv4();
    const expiresIn = this.parseExpiry(this.refreshTokenExpiry);
    
    // Store refresh token in database
    await authModel.createToken({
      userId,
      token: tokenId,
      type: 'REFRESH',
      expiresAt: new Date(Date.now() + expiresIn),
    });

    return tokenId;
  }

  /**
   * Generate token pair (access + refresh)
   */
  async generateTokenPair(
    userId: string,
    email: string,
    role?: string,
    permissions?: string[]
  ): Promise<TokenPair> {
    const accessToken = await this.generateAccessToken({
      userId,
      email,
      role,
      permissions,
    });

    const refreshToken = await this.generateRefreshToken(userId);
    const expiresIn = this.parseExpiry(this.accessTokenExpiry);

    return {
      accessToken,
      refreshToken,
      expiresIn,
    };
  }

  /**
   * Verify access token
   */
  async verifyAccessToken(token: string): Promise<TokenPayload | null> {
    try {
      // Check if token is blacklisted
      if (await this.isTokenBlacklisted(token)) {
        return null;
      }

      const payload = jwt.verify(token, this.jwtSecret, {
        issuer: 'auth-service',
        audience: 'microservice-simple',
      }) as TokenPayload;

      return payload;
    } catch (error) {
      console.error('Token verification failed:', error);
      return null;
    }
  }

  /**
   * Verify refresh token
   */
  async verifyRefreshToken(token: string): Promise<{ userId: string; tokenId: string } | null> {
    try {
      const tokenRecord = await authModel.findTokenByValue(token);
      
      if (!tokenRecord || !tokenRecord.isActive) {
        return null;
      }

      if (tokenRecord.expiresAt < new Date()) {
        return null;
      }

      return {
        userId: tokenRecord.userId,
        tokenId: tokenRecord.id,
      };
    } catch (error) {
      console.error('Refresh token verification failed:', error);
      return null;
    }
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshAccessToken(
    refreshToken: string,
    userEmail: string,
    userRole?: string,
    userPermissions?: string[]
  ): Promise<{ accessToken: string; expiresIn: number } | null> {
    const tokenData = await this.verifyRefreshToken(refreshToken);
    
    if (!tokenData) {
      return null;
    }

    const accessToken = await this.generateAccessToken({
      userId: tokenData.userId,
      email: userEmail,
      role: userRole,
      permissions: userPermissions,
    });

    const expiresIn = this.parseExpiry(this.accessTokenExpiry);

    return {
      accessToken,
      expiresIn,
    };
  }

  /**
   * Blacklist token
   */
  async blacklistToken(token: string): Promise<void> {
    const cacheKey = `blacklist:${token}`;
    const ttl = this.parseExpiry(this.accessTokenExpiry);
    
    cacheService.set(cacheKey, true, ttl);
  }

  /**
   * Check if token is blacklisted
   */
  async isTokenBlacklisted(token: string): Promise<boolean> {
    const cacheKey = `blacklist:${token}`;
    return cacheService.has(cacheKey);
  }

  /**
   * Revoke refresh token
   */
  async revokeRefreshToken(token: string): Promise<boolean> {
    try {
      await authModel.revokeTokenByValue(token);
      return true;
    } catch (error) {
      console.error('Failed to revoke refresh token:', error);
      return false;
    }
  }

  /**
   * Revoke all user tokens
   */
  async revokeAllUserTokens(userId: string): Promise<boolean> {
    try {
      await authModel.revokeAllUserTokens(userId);
      return true;
    } catch (error) {
      console.error('Failed to revoke all user tokens:', error);
      return false;
    }
  }

  /**
   * Generate password reset token
   */
  async generatePasswordResetToken(userId: string): Promise<string> {
    const tokenId = uuidv4();
    const expiresIn = 15 * 60 * 1000; // 15 minutes
    
    await authModel.createToken({
      userId,
      token: tokenId,
      type: 'RESET_PASSWORD',
      expiresAt: new Date(Date.now() + expiresIn),
    });

    return tokenId;
  }

  /**
   * Verify password reset token
   */
  async verifyPasswordResetToken(token: string): Promise<{ userId: string } | null> {
    const tokenData = await this.verifyRefreshToken(token);
    
    if (!tokenData) {
      return null;
    }

    const tokenRecord = await authModel.findTokenByValue(token);
    if (!tokenRecord || tokenRecord.type !== 'RESET_PASSWORD') {
      return null;
    }

    return { userId: tokenData.userId };
  }

  /**
   * Generate email verification token
   */
  async generateEmailVerificationToken(userId: string): Promise<string> {
    const tokenId = uuidv4();
    const expiresIn = 24 * 60 * 60 * 1000; // 24 hours
    
    await authModel.createToken({
      userId,
      token: tokenId,
      type: 'EMAIL_VERIFICATION',
      expiresAt: new Date(Date.now() + expiresIn),
    });

    return tokenId;
  }

  /**
   * Verify email verification token
   */
  async verifyEmailVerificationToken(token: string): Promise<{ userId: string } | null> {
    const tokenData = await this.verifyRefreshToken(token);
    
    if (!tokenData) {
      return null;
    }

    const tokenRecord = await authModel.findTokenByValue(token);
    if (!tokenRecord || tokenRecord.type !== 'EMAIL_VERIFICATION') {
      return null;
    }

    return { userId: tokenData.userId };
  }

  /**
   * Clean expired tokens
   */
  async cleanExpiredTokens(): Promise<number> {
    try {
      const result = await authModel.deleteExpiredTokens();
      return result.count;
    } catch (error) {
      console.error('Failed to clean expired tokens:', error);
      return 0;
    }
  }

  /**
   * Parse expiry string to milliseconds
   */
  private parseExpiry(expiry: string): number {
    const match = expiry.match(/^(\d+)([smhd])$/);
    if (!match) {
      return 15 * 60 * 1000; // Default 15 minutes
    }

    const value = parseInt(match[1]!);
    const unit = match[2];

    switch (unit) {
      case 's': return value * 1000;
      case 'm': return value * 60 * 1000;
      case 'h': return value * 60 * 60 * 1000;
      case 'd': return value * 24 * 60 * 60 * 1000;
      default: return 15 * 60 * 1000;
    }
  }
}

// Create and export instance
export const tokenService = new TokenService();
