import { Request, Response, NextFunction } from 'express';
export declare const createRateLimit: (options: {
    windowMs: number;
    maxAttempts: number;
    message?: string;
    skipSuccessfulRequests?: boolean;
}) => (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const loginRateLimit: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const passwordResetRateLimit: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const tokenRefreshRateLimit: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const apiRateLimit: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const strictRateLimit: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const endpointRateLimit: (endpoint: string, maxAttempts?: number) => (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const userRateLimit: (maxAttempts?: number) => (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const ipRateLimit: (maxAttempts?: number) => (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const emailRateLimit: (maxAttempts?: number) => (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const tokenRateLimit: (maxAttempts?: number) => (req: Request, res: Response, next: NextFunction) => Promise<void>;
//# sourceMappingURL=rateLimitMiddleware.d.ts.map