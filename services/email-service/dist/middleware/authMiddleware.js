"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireEmailPermission = exports.superAdminOnly = exports.adminOnly = exports.requirePermission = exports.requireRole = exports.optionalAuthMiddleware = exports.serviceAuthMiddleware = exports.authMiddleware = void 0;
const axios_1 = __importDefault(require("axios"));
const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.status(401).json({
                success: false,
                error: 'Authorization header with Bearer token is required'
            });
            return;
        }
        const token = authHeader.substring(7);
        const authServiceUrl = process.env['AUTH_SERVICE_URL'] || 'http://localhost:6002';
        try {
            const response = await axios_1.default.get(`${authServiceUrl}/api/auth/verify`, {
                headers: {
                    Authorization: `Bearer ${token}`
                },
                timeout: 5000
            });
            if (response.data.success) {
                req.user = response.data.user;
                next();
            }
            else {
                res.status(401).json({
                    success: false,
                    error: 'Invalid token'
                });
            }
        }
        catch (error) {
            console.error('Auth service verification failed:', error);
            res.status(401).json({
                success: false,
                error: 'Token verification failed'
            });
        }
    }
    catch (error) {
        console.error('Auth middleware error:', error);
        res.status(500).json({
            success: false,
            error: 'Authentication error'
        });
    }
};
exports.authMiddleware = authMiddleware;
const serviceAuthMiddleware = async (req, res, next) => {
    try {
        const serviceToken = req.headers['x-service-token'];
        const serviceName = req.headers['x-service-name'];
        if (!serviceToken || !serviceName) {
            res.status(401).json({
                success: false,
                error: 'Service token and name are required'
            });
            return;
        }
        const validServices = ['user-service', 'auth-service', 'email-service'];
        if (!validServices.includes(serviceName)) {
            res.status(401).json({
                success: false,
                error: 'Invalid service name'
            });
            return;
        }
        req.service = {
            name: serviceName,
            token: serviceToken
        };
        next();
    }
    catch (error) {
        console.error('Service auth middleware error:', error);
        res.status(500).json({
            success: false,
            error: 'Service authentication error'
        });
    }
};
exports.serviceAuthMiddleware = serviceAuthMiddleware;
const optionalAuthMiddleware = async (req, _res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            next();
            return;
        }
        const token = authHeader.substring(7);
        const authServiceUrl = process.env['AUTH_SERVICE_URL'] || 'http://localhost:6002';
        try {
            const response = await axios_1.default.get(`${authServiceUrl}/api/auth/verify`, {
                headers: {
                    Authorization: `Bearer ${token}`
                },
                timeout: 5000
            });
            if (response.data.success) {
                req.user = response.data.user;
            }
        }
        catch (error) {
            console.warn('Optional auth verification failed:', error);
        }
        next();
    }
    catch (error) {
        console.error('Optional auth middleware error:', error);
        next();
    }
};
exports.optionalAuthMiddleware = optionalAuthMiddleware;
const requireRole = (roles) => {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                error: 'Authentication required'
            });
            return;
        }
        const userRole = req.user.role;
        const requiredRoles = Array.isArray(roles) ? roles : [roles];
        if (!requiredRoles.includes(userRole)) {
            res.status(403).json({
                success: false,
                error: 'Insufficient permissions'
            });
            return;
        }
        next();
    };
};
exports.requireRole = requireRole;
const requirePermission = (permissions) => {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                error: 'Authentication required'
            });
            return;
        }
        const userPermissions = req.user.permissions || [];
        const requiredPermissions = Array.isArray(permissions) ? permissions : [permissions];
        const hasPermission = requiredPermissions.every(permission => userPermissions.includes(permission));
        if (!hasPermission) {
            res.status(403).json({
                success: false,
                error: 'Insufficient permissions'
            });
            return;
        }
        next();
    };
};
exports.requirePermission = requirePermission;
const adminOnly = (req, res, next) => {
    if (!req.user) {
        res.status(401).json({
            success: false,
            error: 'Authentication required'
        });
        return;
    }
    if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
        res.status(403).json({
            success: false,
            error: 'Admin access required'
        });
        return;
    }
    next();
};
exports.adminOnly = adminOnly;
const superAdminOnly = (req, res, next) => {
    if (!req.user) {
        res.status(401).json({
            success: false,
            error: 'Authentication required'
        });
        return;
    }
    if (req.user.role !== 'super_admin') {
        res.status(403).json({
            success: false,
            error: 'Super admin access required'
        });
        return;
    }
    next();
};
exports.superAdminOnly = superAdminOnly;
const requireEmailPermission = (permission) => {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                error: 'Authentication required'
            });
            return;
        }
        const userPermissions = req.user.permissions || [];
        const emailPermission = `email-service:${permission}`;
        if (!userPermissions.includes(emailPermission) &&
            !userPermissions.includes('email-service:manage') &&
            req.user.role !== 'super_admin') {
            res.status(403).json({
                success: false,
                error: `Permission required: ${emailPermission}`
            });
            return;
        }
        next();
    };
};
exports.requireEmailPermission = requireEmailPermission;
//# sourceMappingURL=authMiddleware.js.map