import { Request, Response, NextFunction } from 'express';
export declare class AppError extends Error {
    statusCode: number;
    isOperational: boolean;
    constructor(message: string, statusCode?: number, isOperational?: boolean);
}
export declare class ValidationError extends AppError {
    constructor(message: string);
}
export declare class AuthenticationError extends AppError {
    constructor(message?: string);
}
export declare class AuthorizationError extends AppError {
    constructor(message?: string);
}
export declare class NotFoundError extends AppError {
    constructor(message?: string);
}
export declare class ConflictError extends AppError {
    constructor(message?: string);
}
export declare class RateLimitError extends AppError {
    constructor(message?: string);
}
export declare class DatabaseError extends AppError {
    constructor(message?: string);
}
export declare class ExternalServiceError extends AppError {
    constructor(message?: string);
}
export declare const errorHandler: (error: Error, req: Request, res: Response, next: NextFunction) => void;
export declare const notFoundHandler: (req: Request, res: Response) => void;
export declare const asyncHandler: (fn: Function) => (req: Request, res: Response, next: NextFunction) => void;
export declare const createError: (message: string, statusCode?: number) => AppError;
export declare const createValidationError: (message: string) => ValidationError;
export declare const createAuthenticationError: (message?: string) => AuthenticationError;
export declare const createAuthorizationError: (message?: string) => AuthorizationError;
export declare const createNotFoundError: (message?: string) => NotFoundError;
export declare const createConflictError: (message?: string) => ConflictError;
export declare const createRateLimitError: (message?: string) => RateLimitError;
export declare const createDatabaseError: (message?: string) => DatabaseError;
export declare const createExternalServiceError: (message?: string) => ExternalServiceError;
export declare const sendErrorResponse: (res: Response, error: AppError) => void;
export declare const sendSuccessResponse: (res: Response, data: any, message?: string, statusCode?: number) => void;
export declare const sendValidationError: (res: Response, errors: any[]) => void;
export declare const sendUnauthorizedError: (res: Response, message?: string) => void;
export declare const sendForbiddenError: (res: Response, message?: string) => void;
export declare const sendNotFoundError: (res: Response, message?: string) => void;
export declare const sendConflictError: (res: Response, message?: string) => void;
export declare const sendRateLimitError: (res: Response, message?: string) => void;
export declare const sendInternalServerError: (res: Response, message?: string) => void;
//# sourceMappingURL=errorHandler.d.ts.map