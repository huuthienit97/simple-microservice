import { Request, Response, NextFunction } from 'express';
export declare class ValidationError extends Error {
    statusCode: number;
    details?: any[];
    constructor(message: string, details?: any[]);
}
export declare class NotFoundError extends Error {
    statusCode: number;
    constructor(message?: string);
}
export declare class ConflictError extends Error {
    statusCode: number;
    constructor(message?: string);
}
export declare class UnauthorizedError extends Error {
    statusCode: number;
    constructor(message?: string);
}
export declare class ForbiddenError extends Error {
    statusCode: number;
    constructor(message?: string);
}
export declare class InternalServerError extends Error {
    statusCode: number;
    constructor(message?: string);
}
export declare function errorHandler(error: Error, req: Request, res: Response, next: NextFunction): void;
export declare function notFoundHandler(req: Request, res: Response): void;
export declare function asyncHandler(fn: Function): (req: Request, res: Response, next: NextFunction) => void;
export declare function logError(error: Error, context?: any): void;
export declare function sendSuccessResponse(res: Response, data: any, message?: string, statusCode?: number): void;
//# sourceMappingURL=errorHandler.d.ts.map