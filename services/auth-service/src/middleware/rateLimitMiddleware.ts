/**
 * Rate limiting middleware
 */

import { Request, Response, NextFunction } from 'express';
import { securityService } from '../services/securityService';

/**
 * Rate limit middleware factory
 */
export const createRateLimit = (options: {
  windowMs: number;
  maxAttempts: number;
  message?: string;
  skipSuccessfulRequests?: boolean;
}) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const identifier = req.ip || req.connection.remoteAddress || 'unknown';
      const rateLimit = await securityService.checkLoginRateLimit(identifier);

      if (!rateLimit.isAllowed) {
        res.status(429).json({
          success: false,
          message: options.message || `Too many requests. Try again in ${Math.ceil(rateLimit.retryAfter! / 60)} minutes.`,
          data: {
            remainingAttempts: rateLimit.remainingAttempts,
            resetTime: rateLimit.resetTime,
            retryAfter: rateLimit.retryAfter,
          },
        });
        return;
      }

      // Add rate limit info to response headers
      res.set({
        'X-RateLimit-Limit': options.maxAttempts.toString(),
        'X-RateLimit-Remaining': rateLimit.remainingAttempts.toString(),
        'X-RateLimit-Reset': Math.ceil(rateLimit.resetTime.getTime() / 1000).toString(),
      });

      next();
    } catch (error) {
      console.error('Rate limit middleware error:', error);
      next();
    }
  };
};

/**
 * Login rate limit middleware
 */
export const loginRateLimit = createRateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxAttempts: 5,
  message: 'Too many login attempts. Please try again later.',
});

/**
 * Password reset rate limit middleware
 */
export const passwordResetRateLimit = createRateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  maxAttempts: 3,
  message: 'Too many password reset attempts. Please try again later.',
});

/**
 * Token refresh rate limit middleware
 */
export const tokenRefreshRateLimit = createRateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  maxAttempts: 10,
  message: 'Too many token refresh attempts. Please try again later.',
});

/**
 * General API rate limit middleware
 */
export const apiRateLimit = createRateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxAttempts: 100,
  message: 'Too many API requests. Please try again later.',
});

/**
 * Strict rate limit middleware for sensitive operations
 */
export const strictRateLimit = createRateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  maxAttempts: 5,
  message: 'Too many attempts. Please try again later.',
});

/**
 * Rate limit middleware for specific endpoints
 */
export const endpointRateLimit = (endpoint: string, maxAttempts: number = 10) => {
  return createRateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxAttempts,
    message: `Too many requests to ${endpoint}. Please try again later.`,
  });
};

/**
 * Rate limit middleware for user-specific operations
 */
export const userRateLimit = (maxAttempts: number = 20) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        next();
        return;
      }

      const identifier = `user:${userId}`;
      const rateLimit = await securityService.checkLoginRateLimit(identifier);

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
    } catch (error) {
      console.error('User rate limit middleware error:', error);
      next();
    }
  };
};

/**
 * Rate limit middleware for IP-based operations
 */
export const ipRateLimit = (maxAttempts: number = 50) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
      const rateLimit = await securityService.checkLoginRateLimit(ipAddress);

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
    } catch (error) {
      console.error('IP rate limit middleware error:', error);
      next();
    }
  };
};

/**
 * Rate limit middleware for email-based operations
 */
export const emailRateLimit = (maxAttempts: number = 5) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const email = req.body?.email;
      if (!email) {
        next();
        return;
      }

      const rateLimit = await securityService.checkPasswordResetRateLimit(email);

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
    } catch (error) {
      console.error('Email rate limit middleware error:', error);
      next();
    }
  };
};

/**
 * Rate limit middleware for token-based operations
 */
export const tokenRateLimit = (maxAttempts: number = 10) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const token = req.body?.refreshToken || req.get('Authorization')?.substring(7);
      if (!token) {
        next();
        return;
      }

      const rateLimit = await securityService.checkTokenRefreshRateLimit(token);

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
    } catch (error) {
      console.error('Token rate limit middleware error:', error);
      next();
    }
  };
};
