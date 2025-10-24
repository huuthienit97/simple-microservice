"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.rateLimitStatus = exports.createCustomRateLimit = exports.analyticsRateLimit = exports.queueRateLimit = exports.healthCheckRateLimit = exports.trackingRateLimit = exports.bulkEmailRateLimit = exports.emailAddressRateLimit = exports.providerRateLimit = exports.templateRateLimit = exports.emailRateLimit = exports.apiRateLimit = void 0;
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
exports.apiRateLimit = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: {
        success: false,
        error: 'Too many requests from this IP, please try again later'
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
        res.status(429).json({
            success: false,
            error: 'Too many requests from this IP, please try again later',
            retryAfter: Math.round(_req.rateLimit?.resetTime || 0)
        });
    }
});
exports.emailRateLimit = (0, express_rate_limit_1.default)({
    windowMs: 60 * 60 * 1000,
    max: 50,
    message: {
        success: false,
        error: 'Email sending rate limit exceeded, please try again later'
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
        res.status(429).json({
            success: false,
            error: 'Email sending rate limit exceeded, please try again later',
            retryAfter: Math.round(_req.rateLimit?.resetTime || 0)
        });
    }
});
exports.templateRateLimit = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: {
        success: false,
        error: 'Template operation rate limit exceeded, please try again later'
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        res.status(429).json({
            success: false,
            error: 'Template operation rate limit exceeded, please try again later',
            retryAfter: Math.round(req.rateLimit?.resetTime || 0)
        });
    }
});
exports.providerRateLimit = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: {
        success: false,
        error: 'Provider operation rate limit exceeded, please try again later'
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        res.status(429).json({
            success: false,
            error: 'Provider operation rate limit exceeded, please try again later',
            retryAfter: Math.round(req.rateLimit?.resetTime || 0)
        });
    }
});
const emailAddressRateLimit = (rateLimitService) => {
    return async (req, res, next) => {
        try {
            const { to } = req.body;
            if (!to) {
                next();
                return;
            }
            const canSend = await rateLimitService.checkRateLimit(to);
            if (!canSend) {
                const usageStats = rateLimitService.getUsageStats(to);
                res.status(429).json({
                    success: false,
                    error: 'Rate limit exceeded for this email address',
                    retryAfter: rateLimitService.getTimeUntilReset(to),
                    usage: usageStats
                });
                return;
            }
            next();
        }
        catch (error) {
            console.error('Email address rate limit error:', error);
            next();
        }
    };
};
exports.emailAddressRateLimit = emailAddressRateLimit;
exports.bulkEmailRateLimit = (0, express_rate_limit_1.default)({
    windowMs: 60 * 60 * 1000,
    max: 5,
    message: {
        success: false,
        error: 'Bulk email rate limit exceeded, please try again later'
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        res.status(429).json({
            success: false,
            error: 'Bulk email rate limit exceeded, please try again later',
            retryAfter: Math.round(req.rateLimit?.resetTime || 0)
        });
    }
});
exports.trackingRateLimit = (0, express_rate_limit_1.default)({
    windowMs: 60 * 1000,
    max: 1000,
    message: {
        success: false,
        error: 'Tracking request rate limit exceeded'
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        res.status(429).json({
            success: false,
            error: 'Tracking request rate limit exceeded',
            retryAfter: Math.round(req.rateLimit?.resetTime || 0)
        });
    }
});
exports.healthCheckRateLimit = (0, express_rate_limit_1.default)({
    windowMs: 60 * 1000,
    max: 60,
    message: {
        success: false,
        error: 'Health check rate limit exceeded'
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        res.status(429).json({
            success: false,
            error: 'Health check rate limit exceeded',
            retryAfter: Math.round(req.rateLimit?.resetTime || 0)
        });
    }
});
exports.queueRateLimit = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 30,
    message: {
        success: false,
        error: 'Queue operation rate limit exceeded, please try again later'
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        res.status(429).json({
            success: false,
            error: 'Queue operation rate limit exceeded, please try again later',
            retryAfter: Math.round(req.rateLimit?.resetTime || 0)
        });
    }
});
exports.analyticsRateLimit = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 50,
    message: {
        success: false,
        error: 'Analytics request rate limit exceeded, please try again later'
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        res.status(429).json({
            success: false,
            error: 'Analytics request rate limit exceeded, please try again later',
            retryAfter: Math.round(req.rateLimit?.resetTime || 0)
        });
    }
});
const createCustomRateLimit = (options) => {
    return (0, express_rate_limit_1.default)({
        windowMs: options.windowMs,
        max: options.max,
        message: {
            success: false,
            error: options.message || 'Rate limit exceeded'
        },
        standardHeaders: true,
        legacyHeaders: false,
        skipSuccessfulRequests: options.skipSuccessfulRequests || false,
        skipFailedRequests: options.skipFailedRequests || false,
        handler: (req, res) => {
            res.status(429).json({
                success: false,
                error: options.message || 'Rate limit exceeded',
                retryAfter: Math.round(req.rateLimit?.resetTime || 0)
            });
        }
    });
};
exports.createCustomRateLimit = createCustomRateLimit;
const rateLimitStatus = (req, res, next) => {
    if (req.rateLimit) {
        res.set({
            'X-RateLimit-Limit': req.rateLimit.limit.toString(),
            'X-RateLimit-Remaining': req.rateLimit.remaining.toString(),
            'X-RateLimit-Reset': new Date(req.rateLimit.resetTime).toISOString()
        });
    }
    next();
};
exports.rateLimitStatus = rateLimitStatus;
//# sourceMappingURL=rateLimitMiddleware.js.map