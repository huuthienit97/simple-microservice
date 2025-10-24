/**
 * AuthService - Main authentication service
 */

import { authModel } from '../models/authModel';
import { rbacService } from './rbacService';
import { tokenService, TokenPair } from './tokenService';
import { passwordService } from './passwordService';
import { sessionService, SessionMetadata } from './sessionService';
import { securityService } from './securityService';
import { userServiceClient } from '../utils/httpClient';

export interface LoginRequest {
  email: string;
  password: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data?: {
    user: {
      id: string;
      email: string;
      role: string;
      permissions: string[];
    };
    tokens: TokenPair;
    session: {
      id: string;
      expiresAt: Date;
    };
  };
}

export interface RegisterRequest {
  email: string;
  password: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface RegisterResponse {
  success: boolean;
  message: string;
  data?: {
    user: {
      id: string;
      email: string;
    };
  };
}

export interface RefreshTokenRequest {
  refreshToken: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface RefreshTokenResponse {
  success: boolean;
  message: string;
  data?: {
    accessToken: string;
    expiresIn: number;
  };
}

export class AuthService {
  /**
   * Login user
   */
  async login(request: LoginRequest): Promise<LoginResponse> {
    try {
      const { email, password, ipAddress, userAgent } = request;
      
      // Check rate limit
      const rateLimitKey = `${ipAddress || 'unknown'}:${email}`;
      const rateLimit = await securityService.checkLoginRateLimit(rateLimitKey);
      
      if (!rateLimit.isAllowed) {
        await securityService.recordLoginAttempt(rateLimitKey, false);
        return {
          success: false,
          message: `Too many login attempts. Try again in ${Math.ceil(rateLimit.retryAfter! / 60)} minutes.`,
        };
      }

      // Check if IP is blocked
      if (ipAddress && await securityService.isIPBlocked(ipAddress)) {
        return {
          success: false,
          message: 'Access denied from this IP address.',
        };
      }

      // Find user
      const user = await authModel.findUserByEmail(email);
      if (!user) {
        await securityService.recordLoginAttempt(rateLimitKey, false);
        await securityService.logSecurityEvent({
          type: 'LOGIN_ATTEMPT',
          ipAddress: ipAddress || 'unknown',
          userAgent,
          success: false,
          timestamp: new Date(),
          metadata: { reason: 'User not found' },
        });
        
        return {
          success: false,
          message: 'Invalid email or password.',
        };
      }

      // Check if user is active
      if (!user.isActive) {
        await securityService.recordLoginAttempt(rateLimitKey, false);
        return {
          success: false,
          message: 'Account is deactivated.',
        };
      }

      // Check if account is locked
      if (await securityService.isAccountLocked(user.id)) {
        await securityService.recordLoginAttempt(rateLimitKey, false);
        return {
          success: false,
          message: 'Account is temporarily locked due to too many failed attempts.',
        };
      }

      // Verify password
      const isPasswordValid = await passwordService.verifyPassword(password, user.passwordHash);
      if (!isPasswordValid) {
        await securityService.incrementLoginAttempts(user.id);
        await securityService.recordLoginAttempt(rateLimitKey, false);
        
        // Check if account should be locked
        if (await securityService.shouldLockAccount(user.id)) {
          await securityService.lockAccount(user.id);
        }
        
        await securityService.logSecurityEvent({
          type: 'LOGIN_ATTEMPT',
          userId: user.id,
          ipAddress: ipAddress || 'unknown',
          userAgent,
          success: false,
          timestamp: new Date(),
          metadata: { reason: 'Invalid password' },
        });
        
        return {
          success: false,
          message: 'Invalid email or password.',
        };
      }

      // Reset login attempts on successful login
      await securityService.resetLoginAttempts(user.id);
      await securityService.recordLoginAttempt(rateLimitKey, true);

      // Get user roles and permissions
      const roles = await rbacService.getUserRoles(user.id);
      const permissions = await rbacService.getUserPermissions(user.id);
      const roleNames = roles.map(role => role.name);
      const permissionNames = permissions.map(permission => permission.name);

      // Generate tokens
      const tokens = await tokenService.generateTokenPair(
        user.id,
        user.email,
        roleNames[0], // Primary role
        permissionNames
      );

      // Create session
      const sessionToken = sessionService.generateSessionToken();
      const sessionExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
      
      const session = await sessionService.createSession({
        userId: user.id,
        token: sessionToken,
        expiresAt: sessionExpiry,
        metadata: {
          ipAddress,
          userAgent,
        },
      });

      // Update last login
      await authModel.updateUser(user.id, {
        lastLoginAt: new Date(),
      });

      // Log successful login
      await securityService.logSecurityEvent({
        type: 'LOGIN_ATTEMPT',
        userId: user.id,
        ipAddress: ipAddress || 'unknown',
        userAgent,
        success: true,
        timestamp: new Date(),
      });

      return {
        success: true,
        message: 'Login successful.',
        data: {
          user: {
            id: user.id,
            email: user.email,
            role: roleNames[0] || 'USER',
            permissions: permissionNames,
          },
          tokens,
          session: {
            id: session.id,
            expiresAt: session.expiresAt,
          },
        },
      };
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        message: 'Login failed due to server error.',
      };
    }
  }

  /**
   * Register new user
   */
  async register(request: RegisterRequest): Promise<RegisterResponse> {
    try {
      const { email, password, ipAddress, userAgent } = request;
      
      // Check if user already exists
      const existingUser = await authModel.findUserByEmail(email);
      if (existingUser) {
        return {
          success: false,
          message: 'User with this email already exists.',
        };
      }

      // Validate password strength
      const passwordValidation = passwordService.validatePasswordStrength(password);
      if (!passwordValidation.isValid) {
        return {
          success: false,
          message: `Password validation failed: ${passwordValidation.errors.join(', ')}`,
        };
      }

      // Hash password
      const passwordHash = await passwordService.hashPassword(password);

      // Create user
      const user = await authModel.createUser({
        email,
        passwordHash,
        isActive: true,
      });

      // Assign default USER role
      const userRole = await rbacService.getRoleByName('USER');
      if (userRole) {
        await rbacService.assignRoleToUser(user.id, userRole.id);
      }

      // Log registration
      await securityService.logSecurityEvent({
        type: 'LOGIN_ATTEMPT',
        userId: user.id,
        ipAddress: ipAddress || 'unknown',
        userAgent,
        success: true,
        timestamp: new Date(),
        metadata: { reason: 'User registration' },
      });

      return {
        success: true,
        message: 'User registered successfully.',
        data: {
          user: {
            id: user.id,
            email: user.email,
          },
        },
      };
    } catch (error) {
      console.error('Registration error:', error);
      return {
        success: false,
        message: 'Registration failed due to server error.',
      };
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(request: RefreshTokenRequest): Promise<RefreshTokenResponse> {
    try {
      const { refreshToken, ipAddress, userAgent } = request;
      
      // Check rate limit
      const rateLimit = await securityService.checkTokenRefreshRateLimit(refreshToken);
      if (!rateLimit.isAllowed) {
        await securityService.recordTokenRefreshAttempt(refreshToken);
        return {
          success: false,
          message: `Too many refresh attempts. Try again in ${Math.ceil(rateLimit.retryAfter! / 60)} minutes.`,
        };
      }

      // Verify refresh token
      const tokenData = await tokenService.verifyRefreshToken(refreshToken);
      if (!tokenData) {
        await securityService.recordTokenRefreshAttempt(refreshToken);
        return {
          success: false,
          message: 'Invalid or expired refresh token.',
        };
      }

      // Get user
      const user = await authModel.findUserById(tokenData.userId);
      if (!user || !user.isActive) {
        return {
          success: false,
          message: 'User not found or inactive.',
        };
      }

      // Get user roles and permissions
      const roles = await rbacService.getUserRoles(user.id);
      const permissions = await rbacService.getUserPermissions(user.id);
      const roleNames = roles.map(role => role.name);
      const permissionNames = permissions.map(permission => permission.name);

      // Generate new access token
      const newAccessToken = await tokenService.generateAccessToken({
        userId: user.id,
        email: user.email,
        role: roleNames[0],
        permissions: permissionNames,
      });

      const expiresIn = 15 * 60 * 1000; // 15 minutes

      // Record refresh attempt
      await securityService.recordTokenRefreshAttempt(refreshToken);

      return {
        success: true,
        message: 'Token refreshed successfully.',
        data: {
          accessToken: newAccessToken,
          expiresIn,
        },
      };
    } catch (error) {
      console.error('Token refresh error:', error);
      return {
        success: false,
        message: 'Token refresh failed due to server error.',
      };
    }
  }

  /**
   * Logout user
   */
  async logout(accessToken: string, refreshToken?: string): Promise<{ success: boolean; message: string }> {
    try {
      // Blacklist access token
      await tokenService.blacklistToken(accessToken);

      // Revoke refresh token if provided
      if (refreshToken) {
        await tokenService.revokeRefreshToken(refreshToken);
      }

      return {
        success: true,
        message: 'Logout successful.',
      };
    } catch (error) {
      console.error('Logout error:', error);
      return {
        success: false,
        message: 'Logout failed due to server error.',
      };
    }
  }

  /**
   * Verify token
   */
  async verifyToken(token: string): Promise<{ valid: boolean; user?: any }> {
    try {
      const payload = await tokenService.verifyAccessToken(token);
      if (!payload) {
        return { valid: false };
      }

      // Get user details
      const user = await authModel.findUserById(payload.userId);
      if (!user || !user.isActive) {
        return { valid: false };
      }

      return {
        valid: true,
        user: {
          id: user.id,
          email: user.email,
          role: payload.role,
          permissions: payload.permissions,
        },
      };
    } catch (error) {
      console.error('Token verification error:', error);
      return { valid: false };
    }
  }

  /**
   * Get current user profile
   */
  async getCurrentUser(userId: string): Promise<{ success: boolean; user?: any }> {
    try {
      const user = await authModel.findUserById(userId);
      if (!user) {
        return { success: false };
      }

      const roles = await rbacService.getUserRoles(userId);
      const permissions = await rbacService.getUserPermissions(userId);

      return {
        success: true,
        user: {
          id: user.id,
          email: user.email,
          isActive: user.isActive,
          lastLoginAt: user.lastLoginAt,
          roles: roles.map(role => ({
            id: role.id,
            name: role.name,
            description: role.description,
          })),
          permissions: permissions.map(permission => ({
            id: permission.id,
            name: permission.name,
            resource: permission.resource,
            action: permission.action,
          })),
        },
      };
    } catch (error) {
      console.error('Get current user error:', error);
      return { success: false };
    }
  }
}

// Create and export instance
export const authService = new AuthService();
