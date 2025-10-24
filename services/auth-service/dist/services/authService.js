"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authService = exports.AuthService = void 0;
const authModel_1 = require("../models/authModel");
const rbacService_1 = require("./rbacService");
const tokenService_1 = require("./tokenService");
const passwordService_1 = require("./passwordService");
const sessionService_1 = require("./sessionService");
const securityService_1 = require("./securityService");
class AuthService {
    async login(request) {
        try {
            const { email, password, ipAddress, userAgent } = request;
            const rateLimitKey = `${ipAddress || 'unknown'}:${email}`;
            const rateLimit = await securityService_1.securityService.checkLoginRateLimit(rateLimitKey);
            if (!rateLimit.isAllowed) {
                await securityService_1.securityService.recordLoginAttempt(rateLimitKey, false);
                return {
                    success: false,
                    message: `Too many login attempts. Try again in ${Math.ceil(rateLimit.retryAfter / 60)} minutes.`,
                };
            }
            if (ipAddress && await securityService_1.securityService.isIPBlocked(ipAddress)) {
                return {
                    success: false,
                    message: 'Access denied from this IP address.',
                };
            }
            const user = await authModel_1.authModel.findUserByEmail(email);
            if (!user) {
                await securityService_1.securityService.recordLoginAttempt(rateLimitKey, false);
                await securityService_1.securityService.logSecurityEvent({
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
            if (!user.isActive) {
                await securityService_1.securityService.recordLoginAttempt(rateLimitKey, false);
                return {
                    success: false,
                    message: 'Account is deactivated.',
                };
            }
            if (await securityService_1.securityService.isAccountLocked(user.id)) {
                await securityService_1.securityService.recordLoginAttempt(rateLimitKey, false);
                return {
                    success: false,
                    message: 'Account is temporarily locked due to too many failed attempts.',
                };
            }
            const isPasswordValid = await passwordService_1.passwordService.verifyPassword(password, user.passwordHash);
            if (!isPasswordValid) {
                await securityService_1.securityService.incrementLoginAttempts(user.id);
                await securityService_1.securityService.recordLoginAttempt(rateLimitKey, false);
                if (await securityService_1.securityService.shouldLockAccount(user.id)) {
                    await securityService_1.securityService.lockAccount(user.id);
                }
                await securityService_1.securityService.logSecurityEvent({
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
            await securityService_1.securityService.resetLoginAttempts(user.id);
            await securityService_1.securityService.recordLoginAttempt(rateLimitKey, true);
            const roles = await rbacService_1.rbacService.getUserRoles(user.id);
            const permissions = await rbacService_1.rbacService.getUserPermissions(user.id);
            const roleNames = roles.map(role => role.name);
            const permissionNames = permissions.map(permission => permission.name);
            const tokens = await tokenService_1.tokenService.generateTokenPair(user.id, user.email, roleNames[0], permissionNames);
            const sessionToken = sessionService_1.sessionService.generateSessionToken();
            const sessionExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
            const session = await sessionService_1.sessionService.createSession({
                userId: user.id,
                token: sessionToken,
                expiresAt: sessionExpiry,
                metadata: {
                    ipAddress,
                    userAgent,
                },
            });
            await authModel_1.authModel.updateUser(user.id, {
                lastLoginAt: new Date(),
            });
            await securityService_1.securityService.logSecurityEvent({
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
        }
        catch (error) {
            console.error('Login error:', error);
            return {
                success: false,
                message: 'Login failed due to server error.',
            };
        }
    }
    async register(request) {
        try {
            const { email, password, ipAddress, userAgent } = request;
            const existingUser = await authModel_1.authModel.findUserByEmail(email);
            if (existingUser) {
                return {
                    success: false,
                    message: 'User with this email already exists.',
                };
            }
            const passwordValidation = passwordService_1.passwordService.validatePasswordStrength(password);
            if (!passwordValidation.isValid) {
                return {
                    success: false,
                    message: `Password validation failed: ${passwordValidation.errors.join(', ')}`,
                };
            }
            const passwordHash = await passwordService_1.passwordService.hashPassword(password);
            const user = await authModel_1.authModel.createUser({
                email,
                passwordHash,
                isActive: true,
            });
            const userRole = await rbacService_1.rbacService.getRoleByName('USER');
            if (userRole) {
                await rbacService_1.rbacService.assignRoleToUser(user.id, userRole.id);
            }
            await securityService_1.securityService.logSecurityEvent({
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
        }
        catch (error) {
            console.error('Registration error:', error);
            return {
                success: false,
                message: 'Registration failed due to server error.',
            };
        }
    }
    async refreshToken(request) {
        try {
            const { refreshToken, ipAddress, userAgent } = request;
            const rateLimit = await securityService_1.securityService.checkTokenRefreshRateLimit(refreshToken);
            if (!rateLimit.isAllowed) {
                await securityService_1.securityService.recordTokenRefreshAttempt(refreshToken);
                return {
                    success: false,
                    message: `Too many refresh attempts. Try again in ${Math.ceil(rateLimit.retryAfter / 60)} minutes.`,
                };
            }
            const tokenData = await tokenService_1.tokenService.verifyRefreshToken(refreshToken);
            if (!tokenData) {
                await securityService_1.securityService.recordTokenRefreshAttempt(refreshToken);
                return {
                    success: false,
                    message: 'Invalid or expired refresh token.',
                };
            }
            const user = await authModel_1.authModel.findUserById(tokenData.userId);
            if (!user || !user.isActive) {
                return {
                    success: false,
                    message: 'User not found or inactive.',
                };
            }
            const roles = await rbacService_1.rbacService.getUserRoles(user.id);
            const permissions = await rbacService_1.rbacService.getUserPermissions(user.id);
            const roleNames = roles.map(role => role.name);
            const permissionNames = permissions.map(permission => permission.name);
            const newAccessToken = await tokenService_1.tokenService.generateAccessToken({
                userId: user.id,
                email: user.email,
                role: roleNames[0],
                permissions: permissionNames,
            });
            const expiresIn = 15 * 60 * 1000;
            await securityService_1.securityService.recordTokenRefreshAttempt(refreshToken);
            return {
                success: true,
                message: 'Token refreshed successfully.',
                data: {
                    accessToken: newAccessToken,
                    expiresIn,
                },
            };
        }
        catch (error) {
            console.error('Token refresh error:', error);
            return {
                success: false,
                message: 'Token refresh failed due to server error.',
            };
        }
    }
    async logout(accessToken, refreshToken) {
        try {
            await tokenService_1.tokenService.blacklistToken(accessToken);
            if (refreshToken) {
                await tokenService_1.tokenService.revokeRefreshToken(refreshToken);
            }
            return {
                success: true,
                message: 'Logout successful.',
            };
        }
        catch (error) {
            console.error('Logout error:', error);
            return {
                success: false,
                message: 'Logout failed due to server error.',
            };
        }
    }
    async verifyToken(token) {
        try {
            const payload = await tokenService_1.tokenService.verifyAccessToken(token);
            if (!payload) {
                return { valid: false };
            }
            const user = await authModel_1.authModel.findUserById(payload.userId);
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
        }
        catch (error) {
            console.error('Token verification error:', error);
            return { valid: false };
        }
    }
    async getCurrentUser(userId) {
        try {
            const user = await authModel_1.authModel.findUserById(userId);
            if (!user) {
                return { success: false };
            }
            const roles = await rbacService_1.rbacService.getUserRoles(userId);
            const permissions = await rbacService_1.rbacService.getUserPermissions(userId);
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
        }
        catch (error) {
            console.error('Get current user error:', error);
            return { success: false };
        }
    }
}
exports.AuthService = AuthService;
exports.authService = new AuthService();
//# sourceMappingURL=authService.js.map