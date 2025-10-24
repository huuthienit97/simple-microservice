/**
 * Unit tests for TokenService
 */

import { TokenService } from '../../src/services/tokenService';
import { authModel } from '../../src/models/authModel';

// Mock dependencies
jest.mock('../../src/models/authModel');
jest.mock('../../src/utils/cache');

describe('TokenService', () => {
  let tokenService: TokenService;
  let mockAuthModel: any;

  beforeEach(() => {
    mockAuthModel = {
      createToken: jest.fn(),
      findTokenByValue: jest.fn(),
      revokeTokenByValue: jest.fn(),
      revokeAllUserTokens: jest.fn(),
      deleteExpiredTokens: jest.fn(),
    };

    // Mock the authModel
    (authModel as any) = mockAuthModel;

    tokenService = new TokenService();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('generateAccessToken', () => {
    it('should generate access token with correct payload', async () => {
      const payload = {
        userId: 'user123',
        email: 'test@example.com',
        role: 'USER',
        permissions: ['user:read'],
      };

      // Mock jwt.sign
      const jwt = require('jsonwebtoken');
      jwt.sign.mockReturnValue('mock-token');

      const token = await tokenService.generateAccessToken(payload);

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
    });
  });

  describe('generateRefreshToken', () => {
    it('should generate refresh token and store in database', async () => {
      const userId = 'user123';
      const mockToken = {
        id: 'token123',
        userId,
        token: 'refresh-token',
        type: 'REFRESH',
        expiresAt: new Date(),
        isActive: true,
        createdAt: new Date(),
      };

      mockAuthModel.createToken.mockResolvedValue(mockToken);

      const token = await tokenService.generateRefreshToken(userId);

      expect(token).toBeDefined();
      expect(mockAuthModel.createToken).toHaveBeenCalledWith({
        userId,
        token: expect.any(String),
        type: 'REFRESH',
        expiresAt: expect.any(Date),
      });
    });
  });

  describe('verifyAccessToken', () => {
    it('should verify valid access token', async () => {
      const mockPayload = {
        userId: 'user123',
        email: 'test@example.com',
        role: 'USER',
        permissions: ['user:read'],
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 900, // 15 minutes
      };

      // Mock jwt.verify
      const jwt = require('jsonwebtoken');
      jwt.verify.mockReturnValue(mockPayload);

      const result = await tokenService.verifyAccessToken('valid-token');

      expect(result).toEqual(mockPayload);
    });

    it('should return null for invalid token', async () => {
      const jwt = require('jsonwebtoken');
      jwt.verify.mockImplementation(() => {
        throw new Error('Invalid token');
      });

      const result = await tokenService.verifyAccessToken('invalid-token');

      expect(result).toBeNull();
    });
  });

  describe('verifyRefreshToken', () => {
    it('should verify valid refresh token', async () => {
      const mockToken = {
        id: 'token123',
        userId: 'user123',
        token: 'refresh-token',
        type: 'REFRESH',
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        isActive: true,
        createdAt: new Date(),
      };

      mockAuthModel.findTokenByValue.mockResolvedValue(mockToken);

      const result = await tokenService.verifyRefreshToken('refresh-token');

      expect(result).toEqual({
        userId: 'user123',
        tokenId: 'token123',
      });
    });

    it('should return null for expired token', async () => {
      const mockToken = {
        id: 'token123',
        userId: 'user123',
        token: 'refresh-token',
        type: 'REFRESH',
        expiresAt: new Date(Date.now() - 1000), // Expired
        isActive: true,
        createdAt: new Date(),
      };

      mockAuthModel.findTokenByValue.mockResolvedValue(mockToken);

      const result = await tokenService.verifyRefreshToken('refresh-token');

      expect(result).toBeNull();
    });

    it('should return null for inactive token', async () => {
      const mockToken = {
        id: 'token123',
        userId: 'user123',
        token: 'refresh-token',
        type: 'REFRESH',
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        isActive: false,
        createdAt: new Date(),
      };

      mockAuthModel.findTokenByValue.mockResolvedValue(mockToken);

      const result = await tokenService.verifyRefreshToken('refresh-token');

      expect(result).toBeNull();
    });
  });

  describe('blacklistToken', () => {
    it('should blacklist token', async () => {
      const cacheService = require('../../src/utils/cache').cacheService;
      cacheService.set = jest.fn();

      await tokenService.blacklistToken('token-to-blacklist');

      expect(cacheService.set).toHaveBeenCalledWith(
        'blacklist:token-to-blacklist',
        true,
        expect.any(Number)
      );
    });
  });

  describe('isTokenBlacklisted', () => {
    it('should check if token is blacklisted', async () => {
      const cacheService = require('../../src/utils/cache').cacheService;
      cacheService.has = jest.fn().mockReturnValue(true);

      const result = await tokenService.isTokenBlacklisted('blacklisted-token');

      expect(result).toBe(true);
      expect(cacheService.has).toHaveBeenCalledWith('blacklist:blacklisted-token');
    });
  });

  describe('revokeRefreshToken', () => {
    it('should revoke refresh token', async () => {
      mockAuthModel.revokeTokenByValue.mockResolvedValue({});

      const result = await tokenService.revokeRefreshToken('refresh-token');

      expect(result).toBe(true);
      expect(mockAuthModel.revokeTokenByValue).toHaveBeenCalledWith('refresh-token');
    });
  });

  describe('generatePasswordResetToken', () => {
    it('should generate password reset token', async () => {
      const userId = 'user123';
      const mockToken = {
        id: 'token123',
        userId,
        token: 'reset-token',
        type: 'RESET_PASSWORD',
        expiresAt: new Date(),
        isActive: true,
        createdAt: new Date(),
      };

      mockAuthModel.createToken.mockResolvedValue(mockToken);

      const token = await tokenService.generatePasswordResetToken(userId);

      expect(token).toBeDefined();
      expect(mockAuthModel.createToken).toHaveBeenCalledWith({
        userId,
        token: expect.any(String),
        type: 'RESET_PASSWORD',
        expiresAt: expect.any(Date),
      });
    });
  });
});
