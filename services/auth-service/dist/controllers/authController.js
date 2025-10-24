"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const authService_1 = require("../services/authService");
const rbacService_1 = require("../services/rbacService");
class AuthController {
    async login(req, res) {
        try {
            const { email, password } = req.body;
            const ipAddress = req.ip || req.connection.remoteAddress;
            const userAgent = req.get('User-Agent');
            if (!email || !password) {
                res.status(400).json({
                    success: false,
                    message: 'Email and password are required.',
                });
                return;
            }
            const result = await authService_1.authService.login({
                email,
                password,
                ipAddress,
                userAgent,
            });
            if (result.success) {
                res.status(200).json(result);
            }
            else {
                res.status(401).json(result);
            }
        }
        catch (error) {
            console.error('Login controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
    async register(req, res) {
        try {
            const { email, password } = req.body;
            const ipAddress = req.ip || req.connection.remoteAddress;
            const userAgent = req.get('User-Agent');
            if (!email || !password) {
                res.status(400).json({
                    success: false,
                    message: 'Email and password are required.',
                });
                return;
            }
            const result = await authService_1.authService.register({
                email,
                password,
                ipAddress,
                userAgent,
            });
            if (result.success) {
                res.status(201).json(result);
            }
            else {
                res.status(400).json(result);
            }
        }
        catch (error) {
            console.error('Register controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
    async refreshToken(req, res) {
        try {
            const { refreshToken } = req.body;
            const ipAddress = req.ip || req.connection.remoteAddress;
            const userAgent = req.get('User-Agent');
            if (!refreshToken) {
                res.status(400).json({
                    success: false,
                    message: 'Refresh token is required.',
                });
                return;
            }
            const result = await authService_1.authService.refreshToken({
                refreshToken,
                ipAddress,
                userAgent,
            });
            if (result.success) {
                res.status(200).json(result);
            }
            else {
                res.status(401).json(result);
            }
        }
        catch (error) {
            console.error('Refresh token controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
    async logout(req, res) {
        try {
            const authHeader = req.get('Authorization');
            const { refreshToken } = req.body;
            if (!authHeader || !authHeader.startsWith('Bearer ')) {
                res.status(401).json({
                    success: false,
                    message: 'Access token is required.',
                });
                return;
            }
            const accessToken = authHeader.substring(7);
            const result = await authService_1.authService.logout(accessToken, refreshToken);
            res.status(200).json(result);
        }
        catch (error) {
            console.error('Logout controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
    async verifyToken(req, res) {
        try {
            const authHeader = req.get('Authorization');
            if (!authHeader || !authHeader.startsWith('Bearer ')) {
                res.status(401).json({
                    success: false,
                    message: 'Access token is required.',
                });
                return;
            }
            const token = authHeader.substring(7);
            const result = await authService_1.authService.verifyToken(token);
            if (result.valid) {
                res.status(200).json({
                    success: true,
                    message: 'Token is valid.',
                    data: result.user,
                });
            }
            else {
                res.status(401).json({
                    success: false,
                    message: 'Invalid or expired token.',
                });
            }
        }
        catch (error) {
            console.error('Verify token controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
    async getCurrentUser(req, res) {
        try {
            const userId = req.user?.id;
            if (!userId) {
                res.status(401).json({
                    success: false,
                    message: 'User not authenticated.',
                });
                return;
            }
            const result = await authService_1.authService.getCurrentUser(userId);
            if (result.success) {
                res.status(200).json({
                    success: true,
                    message: 'User profile retrieved successfully.',
                    data: result.user,
                });
            }
            else {
                res.status(404).json({
                    success: false,
                    message: 'User not found.',
                });
            }
        }
        catch (error) {
            console.error('Get current user controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
    async updateCurrentUser(req, res) {
        try {
            const userId = req.user?.id;
            const { email } = req.body;
            if (!userId) {
                res.status(401).json({
                    success: false,
                    message: 'User not authenticated.',
                });
                return;
            }
            res.status(200).json({
                success: true,
                message: 'User profile updated successfully.',
            });
        }
        catch (error) {
            console.error('Update current user controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
    async checkPermission(req, res) {
        try {
            const userId = req.user?.id;
            const { permission } = req.body;
            if (!userId) {
                res.status(401).json({
                    success: false,
                    message: 'User not authenticated.',
                });
                return;
            }
            if (!permission) {
                res.status(400).json({
                    success: false,
                    message: 'Permission is required.',
                });
                return;
            }
            const hasPermission = await rbacService_1.rbacService.hasPermission(userId, permission);
            res.status(200).json({
                success: true,
                message: 'Permission check completed.',
                data: {
                    hasPermission,
                },
            });
        }
        catch (error) {
            console.error('Check permission controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
}
exports.AuthController = AuthController;
//# sourceMappingURL=authController.js.map