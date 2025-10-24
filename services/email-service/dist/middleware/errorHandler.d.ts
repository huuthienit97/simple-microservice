import { Request, Response, NextFunction } from 'express';
export interface AppError extends Error {
    statusCode?: number;
    isOperational?: boolean;
}
export declare class ValidationError extends Error {
    statusCode: number;
    isOperational: boolean;
    constructor(message: string);
}
export declare class AuthenticationError extends Error {
    statusCode: number;
    isOperational: boolean;
    constructor(message?: string);
}
export declare class AuthorizationError extends Error {
    statusCode: number;
    isOperational: boolean;
    constructor(message?: string);
}
export declare class NotFoundError extends Error {
    statusCode: number;
    isOperational: boolean;
    constructor(message?: string);
}
export declare class ConflictError extends Error {
    statusCode: number;
    isOperational: boolean;
    constructor(message?: string);
}
export declare class RateLimitError extends Error {
    statusCode: number;
    isOperational: boolean;
    constructor(message?: string);
}
export declare class ServiceError extends Error {
    statusCode: number;
    isOperational: boolean;
    constructor(message?: string);
}
export declare class ProviderError extends Error {
    statusCode: number;
    isOperational: boolean;
    constructor(message?: string);
}
export declare class DatabaseError extends Error {
    statusCode: number;
    isOperational: boolean;
    constructor(message?: string);
}
export declare const errorHandler: (error: AppError, _req: Request, res: Response, _next: NextFunction) => void;
export declare const asyncHandler: (fn: Function) => (req: Request, res: Response, next: NextFunction) => void;
export declare const notFoundHandler: (req: Request, _res: Response, next: NextFunction) => void;
export declare const unhandledRejectionHandler: (reason: any, promise: Promise<any>) => void;
export declare const uncaughtExceptionHandler: (error: Error) => void;
export declare const gracefulShutdown: (server: any, signal: string) => void;
export declare const createErrorResponse: (message: string, statusCode?: number, details?: any) => any;
export declare const createSuccessResponse: (data: any, message?: string, _statusCode?: number) => any;
export declare const createValidationError: (field: string, message: string) => ValidationError;
export declare const createServiceError: (service: string, message: string) => ServiceError;
export declare const createProviderError: (provider: string, message: string) => ProviderError;
export declare const createDatabaseError: (operation: string, message: string) => DatabaseError;
//# sourceMappingURL=errorHandler.d.ts.map