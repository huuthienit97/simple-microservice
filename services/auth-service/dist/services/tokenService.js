"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.tokenService = exports.TokenService = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const uuid_1 = require("uuid");
const authModel_1 = require("../models/authModel");
const cache_1 = require("../utils/cache");
class TokenService {
    constructor() {
        this.jwtSecret = process.env.JWT_SECRET || '';
        this.accessTokenExpiry = process.env.JWT_ACCESS_EXPIRES_IN || '15m';
        this.refreshTokenExpiry = process.env.JWT_REFRESH_EXPIRES_IN || '7d';
        if (!this.jwtSecret) {
            throw new Error('JWT_SECRET is required');
        }
    }
    async generateAccessToken(payload) {
        const tokenPayload = {
            ...payload,
            iat: Math.floor(Date.now() / 1000),
        };
        return jsonwebtoken_1.default.sign(tokenPayload, this.jwtSecret, {
            expiresIn: this.accessTokenExpiry,
            issuer: 'auth-service',
            audience: 'microservice-simple',
        });
    }
    async generateRefreshToken(userId) {
        const tokenId = (0, uuid_1.v4)();
        const expiresIn = this.parseExpiry(this.refreshTokenExpiry);
        await authModel_1.authModel.createToken({
            userId,
            token: tokenId,
            type: 'REFRESH',
            expiresAt: new Date(Date.now() + expiresIn),
        });
        return tokenId;
    }
    async generateTokenPair(userId, email, role, permissions) {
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
    async verifyAccessToken(token) {
        try {
            if (await this.isTokenBlacklisted(token)) {
                return null;
            }
            const payload = jsonwebtoken_1.default.verify(token, this.jwtSecret, {
                issuer: 'auth-service',
                audience: 'microservice-simple',
            });
            return payload;
        }
        catch (error) {
            console.error('Token verification failed:', error);
            return null;
        }
    }
    async verifyRefreshToken(token) {
        try {
            const tokenRecord = await authModel_1.authModel.findTokenByValue(token);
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
        }
        catch (error) {
            console.error('Refresh token verification failed:', error);
            return null;
        }
    }
    async refreshAccessToken(refreshToken, userEmail, userRole, userPermissions) {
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
    async blacklistToken(token) {
        const cacheKey = `blacklist:${token}`;
        const ttl = this.parseExpiry(this.accessTokenExpiry);
        cache_1.cacheService.set(cacheKey, true, ttl);
    }
    async isTokenBlacklisted(token) {
        const cacheKey = `blacklist:${token}`;
        return cache_1.cacheService.has(cacheKey);
    }
    async revokeRefreshToken(token) {
        try {
            await authModel_1.authModel.revokeTokenByValue(token);
            return true;
        }
        catch (error) {
            console.error('Failed to revoke refresh token:', error);
            return false;
        }
    }
    async revokeAllUserTokens(userId) {
        try {
            await authModel_1.authModel.revokeAllUserTokens(userId);
            return true;
        }
        catch (error) {
            console.error('Failed to revoke all user tokens:', error);
            return false;
        }
    }
    async generatePasswordResetToken(userId) {
        const tokenId = (0, uuid_1.v4)();
        const expiresIn = 15 * 60 * 1000;
        await authModel_1.authModel.createToken({
            userId,
            token: tokenId,
            type: 'RESET_PASSWORD',
            expiresAt: new Date(Date.now() + expiresIn),
        });
        return tokenId;
    }
    async verifyPasswordResetToken(token) {
        const tokenData = await this.verifyRefreshToken(token);
        if (!tokenData) {
            return null;
        }
        const tokenRecord = await authModel_1.authModel.findTokenByValue(token);
        if (!tokenRecord || tokenRecord.type !== 'RESET_PASSWORD') {
            return null;
        }
        return { userId: tokenData.userId };
    }
    async generateEmailVerificationToken(userId) {
        const tokenId = (0, uuid_1.v4)();
        const expiresIn = 24 * 60 * 60 * 1000;
        await authModel_1.authModel.createToken({
            userId,
            token: tokenId,
            type: 'EMAIL_VERIFICATION',
            expiresAt: new Date(Date.now() + expiresIn),
        });
        return tokenId;
    }
    async verifyEmailVerificationToken(token) {
        const tokenData = await this.verifyRefreshToken(token);
        if (!tokenData) {
            return null;
        }
        const tokenRecord = await authModel_1.authModel.findTokenByValue(token);
        if (!tokenRecord || tokenRecord.type !== 'EMAIL_VERIFICATION') {
            return null;
        }
        return { userId: tokenData.userId };
    }
    async cleanExpiredTokens() {
        try {
            const result = await authModel_1.authModel.deleteExpiredTokens();
            return result.count;
        }
        catch (error) {
            console.error('Failed to clean expired tokens:', error);
            return 0;
        }
    }
    parseExpiry(expiry) {
        const match = expiry.match(/^(\d+)([smhd])$/);
        if (!match) {
            return 15 * 60 * 1000;
        }
        const value = parseInt(match[1]);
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
exports.TokenService = TokenService;
exports.tokenService = new TokenService();
//# sourceMappingURL=tokenService.js.map