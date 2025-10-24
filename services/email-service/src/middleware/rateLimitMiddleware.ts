/**
 * Rate Limiting Middleware
 */

import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';

// Extend Request interface to include rateLimit
declare global {
  namespace Express {
    interface Request {
      rateLimit?: {
        limit: number;
        remaining: number;
        resetTime: number;
      };
    }
  }
}
import { RateLimitService } from '../services/rateLimitService';

/**
 * General API Rate Limiter
 */
export const apiRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    success: false,
    error: 'Too many requests from this IP, please try again later'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req: Request, res: Response) => {
    res.status(429).json({
      success: false,
      error: 'Too many requests from this IP, please try again later',
      retryAfter: Math.round(_req.rateLimit?.resetTime || 0)
    });
  }
});

/**
 * Email Sending Rate Limiter
 */
export const emailRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 50, // Limit each IP to 50 email requests per hour
  message: {
    success: false,
    error: 'Email sending rate limit exceeded, please try again later'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req: Request, res: Response) => {
    res.status(429).json({
      success: false,
      error: 'Email sending rate limit exceeded, please try again later',
      retryAfter: Math.round(_req.rateLimit?.resetTime || 0)
    });
  }
});

/**
 * Template Management Rate Limiter
 */
export const templateRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // Limit each IP to 20 template operations per 15 minutes
  message: {
    success: false,
    error: 'Template operation rate limit exceeded, please try again later'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req: Request, res: Response) => {
    res.status(429).json({
      success: false,
      error: 'Template operation rate limit exceeded, please try again later',
      retryAfter: Math.round(req.rateLimit?.resetTime || 0)
    });
  }
});

/**
 * Provider Management Rate Limiter
 */
export const providerRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 provider operations per 15 minutes
  message: {
    success: false,
    error: 'Provider operation rate limit exceeded, please try again later'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req: Request, res: Response) => {
    res.status(429).json({
      success: false,
      error: 'Provider operation rate limit exceeded, please try again later',
      retryAfter: Math.round(req.rateLimit?.resetTime || 0)
    });
  }
});

/**
 * Email Address Rate Limiter
 */
export const emailAddressRateLimit = (rateLimitService: RateLimitService) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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
    } catch (error) {
      console.error('Email address rate limit error:', error);
      next();
    }
  };
};

/**
 * Bulk Email Rate Limiter
 */
export const bulkEmailRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // Limit each IP to 5 bulk email requests per hour
  message: {
    success: false,
    error: 'Bulk email rate limit exceeded, please try again later'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req: Request, res: Response) => {
    res.status(429).json({
      success: false,
      error: 'Bulk email rate limit exceeded, please try again later',
      retryAfter: Math.round(req.rateLimit?.resetTime || 0)
    });
  }
});

/**
 * Tracking Endpoint Rate Limiter
 */
export const trackingRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 1000, // Limit each IP to 1000 tracking requests per minute
  message: {
    success: false,
    error: 'Tracking request rate limit exceeded'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req: Request, res: Response) => {
    res.status(429).json({
      success: false,
      error: 'Tracking request rate limit exceeded',
      retryAfter: Math.round(req.rateLimit?.resetTime || 0)
    });
  }
});

/**
 * Health Check Rate Limiter
 */
export const healthCheckRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 60, // Limit each IP to 60 health check requests per minute
  message: {
    success: false,
    error: 'Health check rate limit exceeded'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req: Request, res: Response) => {
    res.status(429).json({
      success: false,
      error: 'Health check rate limit exceeded',
      retryAfter: Math.round(req.rateLimit?.resetTime || 0)
    });
  }
});

/**
 * Queue Management Rate Limiter
 */
export const queueRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // Limit each IP to 30 queue operations per 15 minutes
  message: {
    success: false,
    error: 'Queue operation rate limit exceeded, please try again later'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req: Request, res: Response) => {
    res.status(429).json({
      success: false,
      error: 'Queue operation rate limit exceeded, please try again later',
      retryAfter: Math.round(req.rateLimit?.resetTime || 0)
    });
  }
});

/**
 * Analytics Rate Limiter
 */
export const analyticsRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // Limit each IP to 50 analytics requests per 15 minutes
  message: {
    success: false,
    error: 'Analytics request rate limit exceeded, please try again later'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req: Request, res: Response) => {
    res.status(429).json({
      success: false,
      error: 'Analytics request rate limit exceeded, please try again later',
      retryAfter: Math.round(req.rateLimit?.resetTime || 0)
    });
  }
});

/**
 * Custom Rate Limiter Factory
 */
export const createCustomRateLimit = (options: {
  windowMs: number;
  max: number;
  message?: string;
  skipSuccessfulRequests?: boolean;
  skipFailedRequests?: boolean;
}) => {
  return rateLimit({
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
    handler: (req: Request, res: Response) => {
      res.status(429).json({
        success: false,
        error: options.message || 'Rate limit exceeded',
        retryAfter: Math.round(req.rateLimit?.resetTime || 0)
      });
    }
  });
};

/**
 * Rate Limit Status Middleware
 */
export const rateLimitStatus = (req: Request, res: Response, next: NextFunction): void => {
  if (req.rateLimit) {
    res.set({
      'X-RateLimit-Limit': req.rateLimit.limit.toString(),
      'X-RateLimit-Remaining': req.rateLimit.remaining.toString(),
      'X-RateLimit-Reset': new Date(req.rateLimit.resetTime).toISOString()
    });
  }
  next();
};
