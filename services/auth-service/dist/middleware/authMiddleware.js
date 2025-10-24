"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractUserId = exports.requireOwnershipOrAdmin = exports.requireResourceAccess = exports.requireAllPermissions = exports.requireAnyPermission = exports.requirePermission = exports.requireSuperAdmin = exports.requireAdmin = exports.requireRole = exports.requireAuth = exports.authenticateTokenOptional = exports.authenticateToken = void 0;
const tokenService_1 = require("../services/tokenService");
const authenticateToken = async (req, res, next) => {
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
        const result = await tokenService_1.tokenService.verifyAccessToken(token);
        if (!result) {
            res.status(401).json({
                success: false,
                message: 'Invalid or expired token.',
            });
            return;
        }
        req.user = {
            id: result.userId,
            email: result.email,
            role: result.role,
            permissions: result.permissions,
        };
        next();
    }
    catch (error) {
        console.error('Authentication middleware error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error.',
        });
    }
};
exports.authenticateToken = authenticateToken;
const authenticateTokenOptional = async (req, res, next) => {
    try {
        const authHeader = req.get('Authorization');
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            next();
            return;
        }
        const token = authHeader.substring(7);
        const result = await tokenService_1.tokenService.verifyAccessToken(token);
        if (result) {
            req.user = {
                id: result.userId,
                email: result.email,
                role: result.role,
                permissions: result.permissions,
            };
        }
        next();
    }
    catch (error) {
        console.error('Optional authentication middleware error:', error);
        next();
    }
};
exports.authenticateTokenOptional = authenticateTokenOptional;
const requireAuth = (req, res, next) => {
    if (!req.user) {
        res.status(401).json({
            success: false,
            message: 'Authentication required.',
        });
        return;
    }
    next();
};
exports.requireAuth = requireAuth;
const requireRole = (roles) => {
    const allowedRoles = Array.isArray(roles) ? roles : [roles];
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Authentication required.',
            });
            return;
        }
        if (!req.user.role || !allowedRoles.includes(req.user.role)) {
            res.status(403).json({
                success: false,
                message: 'Insufficient permissions.',
            });
            return;
        }
        next();
    };
};
exports.requireRole = requireRole;
exports.requireAdmin = (0, exports.requireRole)(['ADMIN', 'SUPER_ADMIN']);
exports.requireSuperAdmin = (0, exports.requireRole)('SUPER_ADMIN');
const requirePermission = (permission) => {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Authentication required.',
            });
            return;
        }
        if (!req.user.permissions || !req.user.permissions.includes(permission)) {
            res.status(403).json({
                success: false,
                message: 'Insufficient permissions.',
            });
            return;
        }
        next();
    };
};
exports.requirePermission = requirePermission;
const requireAnyPermission = (permissions) => {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Authentication required.',
            });
            return;
        }
        if (!req.user.permissions || !permissions.some(permission => req.user.permissions.includes(permission))) {
            res.status(403).json({
                success: false,
                message: 'Insufficient permissions.',
            });
            return;
        }
        next();
    };
};
exports.requireAnyPermission = requireAnyPermission;
const requireAllPermissions = (permissions) => {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Authentication required.',
            });
            return;
        }
        if (!req.user.permissions || !permissions.every(permission => req.user.permissions.includes(permission))) {
            res.status(403).json({
                success: false,
                message: 'Insufficient permissions.',
            });
            return;
        }
        next();
    };
};
exports.requireAllPermissions = requireAllPermissions;
const requireResourceAccess = (resource, action) => {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Authentication required.',
            });
            return;
        }
        const permission = `${resource}:${action}`;
        if (!req.user.permissions || !req.user.permissions.includes(permission)) {
            res.status(403).json({
                success: false,
                message: 'Insufficient permissions.',
            });
            return;
        }
        next();
    };
};
exports.requireResourceAccess = requireResourceAccess;
const requireOwnershipOrAdmin = (req, res, next) => {
    if (!req.user) {
        res.status(401).json({
            success: false,
            message: 'Authentication required.',
        });
        return;
    }
    const resourceUserId = req.params.id || req.params.userId;
    const isAdmin = req.user.role === 'ADMIN' || req.user.role === 'SUPER_ADMIN';
    const isOwner = req.user.id === resourceUserId;
    if (!isOwner && !isAdmin) {
        res.status(403).json({
            success: false,
            message: 'Access denied. You can only access your own resources.',
        });
        return;
    }
    next();
};
exports.requireOwnershipOrAdmin = requireOwnershipOrAdmin;
const extractUserId = (req, res, next) => {
    const authHeader = req.get('Authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.substring(7);
        try {
            const tokenParts = token.split('.');
            if (tokenParts.length !== 3) {
                return;
            }
            const payload = JSON.parse(Buffer.from(tokenParts[1], 'base64').toString());
            req.user = {
                id: payload.userId,
                email: payload.email,
                role: payload.role,
                permissions: payload.permissions,
            };
        }
        catch (error) {
        }
    }
    next();
};
exports.extractUserId = extractUserId;
//# sourceMappingURL=authMiddleware.js.map