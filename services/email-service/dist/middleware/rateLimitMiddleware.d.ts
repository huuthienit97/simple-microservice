import { Request, Response, NextFunction } from 'express';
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
export declare const apiRateLimit: import("express-rate-limit").RateLimitRequestHandler;
export declare const emailRateLimit: import("express-rate-limit").RateLimitRequestHandler;
export declare const templateRateLimit: import("express-rate-limit").RateLimitRequestHandler;
export declare const providerRateLimit: import("express-rate-limit").RateLimitRequestHandler;
export declare const emailAddressRateLimit: (rateLimitService: RateLimitService) => (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const bulkEmailRateLimit: import("express-rate-limit").RateLimitRequestHandler;
export declare const trackingRateLimit: import("express-rate-limit").RateLimitRequestHandler;
export declare const healthCheckRateLimit: import("express-rate-limit").RateLimitRequestHandler;
export declare const queueRateLimit: import("express-rate-limit").RateLimitRequestHandler;
export declare const analyticsRateLimit: import("express-rate-limit").RateLimitRequestHandler;
export declare const createCustomRateLimit: (options: {
    windowMs: number;
    max: number;
    message?: string;
    skipSuccessfulRequests?: boolean;
    skipFailedRequests?: boolean;
}) => import("express-rate-limit").RateLimitRequestHandler;
export declare const rateLimitStatus: (req: Request, res: Response, next: NextFunction) => void;
//# sourceMappingURL=rateLimitMiddleware.d.ts.map