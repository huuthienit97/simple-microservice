"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InternalServerError = exports.ForbiddenError = exports.UnauthorizedError = exports.ConflictError = exports.NotFoundError = exports.ValidationError = void 0;
exports.errorHandler = errorHandler;
exports.notFoundHandler = notFoundHandler;
exports.asyncHandler = asyncHandler;
exports.logError = logError;
exports.sendSuccessResponse = sendSuccessResponse;
class ValidationError extends Error {
    constructor(message, details) {
        super(message);
        this.name = 'ValidationError';
        this.statusCode = 400;
        this.details = details;
    }
}
exports.ValidationError = ValidationError;
class NotFoundError extends Error {
    constructor(message = 'Resource not found') {
        super(message);
        this.name = 'NotFoundError';
        this.statusCode = 404;
    }
}
exports.NotFoundError = NotFoundError;
class ConflictError extends Error {
    constructor(message = 'Resource already exists') {
        super(message);
        this.name = 'ConflictError';
        this.statusCode = 409;
    }
}
exports.ConflictError = ConflictError;
class UnauthorizedError extends Error {
    constructor(message = 'Unauthorized') {
        super(message);
        this.name = 'UnauthorizedError';
        this.statusCode = 401;
    }
}
exports.UnauthorizedError = UnauthorizedError;
class ForbiddenError extends Error {
    constructor(message = 'Forbidden') {
        super(message);
        this.name = 'ForbiddenError';
        this.statusCode = 403;
    }
}
exports.ForbiddenError = ForbiddenError;
class InternalServerError extends Error {
    constructor(message = 'Internal server error') {
        super(message);
        this.name = 'InternalServerError';
        this.statusCode = 500;
    }
}
exports.InternalServerError = InternalServerError;
function errorHandler(error, req, res, next) {
    console.error('🚨 Error occurred:', {
        name: error.name,
        message: error.message,
        stack: error.stack,
        url: req.url,
        method: req.method,
        timestamp: new Date().toISOString()
    });
    let statusCode = 500;
    let message = 'Internal server error';
    let details;
    if (error instanceof ValidationError) {
        statusCode = error.statusCode;
        message = error.message;
        details = error.details;
    }
    else if (error instanceof NotFoundError) {
        statusCode = error.statusCode;
        message = error.message;
    }
    else if (error instanceof ConflictError) {
        statusCode = error.statusCode;
        message = error.message;
    }
    else if (error instanceof UnauthorizedError) {
        statusCode = error.statusCode;
        message = error.message;
    }
    else if (error instanceof ForbiddenError) {
        statusCode = error.statusCode;
        message = error.message;
    }
    else if (error instanceof InternalServerError) {
        statusCode = error.statusCode;
        message = error.message;
    }
    if (error.name === 'PrismaClientKnownRequestError') {
        const prismaError = error;
        switch (prismaError.code) {
            case 'P2002':
                statusCode = 409;
                message = 'Resource already exists';
                break;
            case 'P2025':
                statusCode = 404;
                message = 'Resource not found';
                break;
            case 'P2003':
                statusCode = 400;
                message = 'Invalid reference';
                break;
            default:
                statusCode = 400;
                message = 'Database error';
        }
    }
    if (error.name === 'ZodError') {
        statusCode = 400;
        message = 'Validation failed';
        details = error.errors;
    }
    const errorResponse = {
        success: false,
        error: message,
        details,
        timestamp: new Date().toISOString(),
        path: req.path,
        method: req.method
    };
    res.status(statusCode).json(errorResponse);
}
function notFoundHandler(req, res) {
    const errorResponse = {
        success: false,
        error: `Route ${req.method} ${req.path} not found`,
        timestamp: new Date().toISOString(),
        path: req.path,
        method: req.method
    };
    res.status(404).json(errorResponse);
}
function asyncHandler(fn) {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
}
function logError(error, context) {
    console.error('🚨 Error logged:', {
        name: error.name,
        message: error.message,
        stack: error.stack,
        context,
        timestamp: new Date().toISOString()
    });
}
function sendSuccessResponse(res, data, message = 'Success', statusCode = 200) {
    res.status(statusCode).json({
        success: true,
        data,
        message,
        timestamp: new Date().toISOString()
    });
}
//# sourceMappingURL=errorHandler.js.map