"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.tokenRateLimit = exports.emailRateLimit = exports.ipRateLimit = exports.userRateLimit = exports.endpointRateLimit = exports.strictRateLimit = exports.apiRateLimit = exports.tokenRefreshRateLimit = exports.passwordResetRateLimit = exports.loginRateLimit = exports.createRateLimit = void 0;
const securityService_1 = require("../services/securityService");
const createRateLimit = (options) => {
    return async (req, res, next) => {
        try {
            const identifier = req.ip || req.connection.remoteAddress || 'unknown';
            const rateLimit = await securityService_1.securityService.checkLoginRateLimit(identifier);
            if (!rateLimit.isAllowed) {
                res.status(429).json({
                    success: false,
                    message: options.message || `Too many requests. Try again in ${Math.ceil(rateLimit.retryAfter / 60)} minutes.`,
                    data: {
                        remainingAttempts: rateLimit.remainingAttempts,
                        resetTime: rateLimit.resetTime,
                        retryAfter: rateLimit.retryAfter,
                    },
                });
                return;
            }
            res.set({
                'X-RateLimit-Limit': options.maxAttempts.toString(),
                'X-RateLimit-Remaining': rateLimit.remainingAttempts.toString(),
                'X-RateLimit-Reset': Math.ceil(rateLimit.resetTime.getTime() / 1000).toString(),
            });
            next();
        }
        catch (error) {
            console.error('Rate limit middleware error:', error);
            next();
        }
    };
};
exports.createRateLimit = createRateLimit;
exports.loginRateLimit = (0, exports.createRateLimit)({
    windowMs: 15 * 60 * 1000,
    maxAttempts: 5,
    message: 'Too many login attempts. Please try again later.',
});
exports.passwordResetRateLimit = (0, exports.createRateLimit)({
    windowMs: 60 * 60 * 1000,
    maxAttempts: 3,
    message: 'Too many password reset attempts. Please try again later.',
});
exports.tokenRefreshRateLimit = (0, exports.createRateLimit)({
    windowMs: 60 * 60 * 1000,
    maxAttempts: 10,
    message: 'Too many token refresh attempts. Please try again later.',
});
exports.apiRateLimit = (0, exports.createRateLimit)({
    windowMs: 15 * 60 * 1000,
    maxAttempts: 100,
    message: 'Too many API requests. Please try again later.',
});
exports.strictRateLimit = (0, exports.createRateLimit)({
    windowMs: 60 * 60 * 1000,
    maxAttempts: 5,
    message: 'Too many attempts. Please try again later.',
});
const endpointRateLimit = (endpoint, maxAttempts = 10) => {
    return (0, exports.createRateLimit)({
        windowMs: 15 * 60 * 1000,
        maxAttempts,
        message: `Too many requests to ${endpoint}. Please try again later.`,
    });
};
exports.endpointRateLimit = endpointRateLimit;
const userRateLimit = (maxAttempts = 20) => {
    return async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                next();
                return;
            }
            const identifier = `user:${userId}`;
            const rateLimit = await securityService_1.securityService.checkLoginRateLimit(identifier);
            if (!rateLimit.isAllowed) {
                res.status(429).json({
                    success: false,
                    message: 'Too many requests for this user. Please try again later.',
                    data: {
                        remainingAttempts: rateLimit.remainingAttempts,
                        resetTime: rateLimit.resetTime,
                        retryAfter: rateLimit.retryAfter,
                    },
                });
                return;
            }
            res.set({
                'X-RateLimit-Limit': maxAttempts.toString(),
                'X-RateLimit-Remaining': rateLimit.remainingAttempts.toString(),
                'X-RateLimit-Reset': Math.ceil(rateLimit.resetTime.getTime() / 1000).toString(),
            });
            next();
        }
        catch (error) {
            console.error('User rate limit middleware error:', error);
            next();
        }
    };
};
exports.userRateLimit = userRateLimit;
const ipRateLimit = (maxAttempts = 50) => {
    return async (req, res, next) => {
        try {
            const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
            const rateLimit = await securityService_1.securityService.checkLoginRateLimit(ipAddress);
            if (!rateLimit.isAllowed) {
                res.status(429).json({
                    success: false,
                    message: 'Too many requests from this IP. Please try again later.',
                    data: {
                        remainingAttempts: rateLimit.remainingAttempts,
                        resetTime: rateLimit.resetTime,
                        retryAfter: rateLimit.retryAfter,
                    },
                });
                return;
            }
            res.set({
                'X-RateLimit-Limit': maxAttempts.toString(),
                'X-RateLimit-Remaining': rateLimit.remainingAttempts.toString(),
                'X-RateLimit-Reset': Math.ceil(rateLimit.resetTime.getTime() / 1000).toString(),
            });
            next();
        }
        catch (error) {
            console.error('IP rate limit middleware error:', error);
            next();
        }
    };
};
exports.ipRateLimit = ipRateLimit;
const emailRateLimit = (maxAttempts = 5) => {
    return async (req, res, next) => {
        try {
            const email = req.body?.email;
            if (!email) {
                next();
                return;
            }
            const rateLimit = await securityService_1.securityService.checkPasswordResetRateLimit(email);
            if (!rateLimit.isAllowed) {
                res.status(429).json({
                    success: false,
                    message: 'Too many requests for this email. Please try again later.',
                    data: {
                        remainingAttempts: rateLimit.remainingAttempts,
                        resetTime: rateLimit.resetTime,
                        retryAfter: rateLimit.retryAfter,
                    },
                });
                return;
            }
            res.set({
                'X-RateLimit-Limit': maxAttempts.toString(),
                'X-RateLimit-Remaining': rateLimit.remainingAttempts.toString(),
                'X-RateLimit-Reset': Math.ceil(rateLimit.resetTime.getTime() / 1000).toString(),
            });
            next();
        }
        catch (error) {
            console.error('Email rate limit middleware error:', error);
            next();
        }
    };
};
exports.emailRateLimit = emailRateLimit;
const tokenRateLimit = (maxAttempts = 10) => {
    return async (req, res, next) => {
        try {
            const token = req.body?.refreshToken || req.get('Authorization')?.substring(7);
            if (!token) {
                next();
                return;
            }
            const rateLimit = await securityService_1.securityService.checkTokenRefreshRateLimit(token);
            if (!rateLimit.isAllowed) {
                res.status(429).json({
                    success: false,
                    message: 'Too many requests for this token. Please try again later.',
                    data: {
                        remainingAttempts: rateLimit.remainingAttempts,
                        resetTime: rateLimit.resetTime,
                        retryAfter: rateLimit.retryAfter,
                    },
                });
                return;
            }
            res.set({
                'X-RateLimit-Limit': maxAttempts.toString(),
                'X-RateLimit-Remaining': rateLimit.remainingAttempts.toString(),
                'X-RateLimit-Reset': Math.ceil(rateLimit.resetTime.getTime() / 1000).toString(),
            });
            next();
        }
        catch (error) {
            console.error('Token rate limit middleware error:', error);
            next();
        }
    };
};
exports.tokenRateLimit = tokenRateLimit;
//# sourceMappingURL=rateLimitMiddleware.js.map