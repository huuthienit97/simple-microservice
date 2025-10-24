"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendInternalServerError = exports.sendRateLimitError = exports.sendConflictError = exports.sendNotFoundError = exports.sendForbiddenError = exports.sendUnauthorizedError = exports.sendValidationError = exports.sendSuccessResponse = exports.sendErrorResponse = exports.createExternalServiceError = exports.createDatabaseError = exports.createRateLimitError = exports.createConflictError = exports.createNotFoundError = exports.createAuthorizationError = exports.createAuthenticationError = exports.createValidationError = exports.createError = exports.asyncHandler = exports.notFoundHandler = exports.errorHandler = exports.ExternalServiceError = exports.DatabaseError = exports.RateLimitError = exports.ConflictError = exports.NotFoundError = exports.AuthorizationError = exports.AuthenticationError = exports.ValidationError = exports.AppError = void 0;
class AppError extends Error {
    constructor(message, statusCode = 500, isOperational = true) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = isOperational;
        Error.captureStackTrace(this, this.constructor);
    }
}
exports.AppError = AppError;
class ValidationError extends AppError {
    constructor(message) {
        super(message, 400);
    }
}
exports.ValidationError = ValidationError;
class AuthenticationError extends AppError {
    constructor(message = 'Authentication failed') {
        super(message, 401);
    }
}
exports.AuthenticationError = AuthenticationError;
class AuthorizationError extends AppError {
    constructor(message = 'Access denied') {
        super(message, 403);
    }
}
exports.AuthorizationError = AuthorizationError;
class NotFoundError extends AppError {
    constructor(message = 'Resource not found') {
        super(message, 404);
    }
}
exports.NotFoundError = NotFoundError;
class ConflictError extends AppError {
    constructor(message = 'Resource already exists') {
        super(message, 409);
    }
}
exports.ConflictError = ConflictError;
class RateLimitError extends AppError {
    constructor(message = 'Too many requests') {
        super(message, 429);
    }
}
exports.RateLimitError = RateLimitError;
class DatabaseError extends AppError {
    constructor(message = 'Database operation failed') {
        super(message, 500);
    }
}
exports.DatabaseError = DatabaseError;
class ExternalServiceError extends AppError {
    constructor(message = 'External service error') {
        super(message, 502);
    }
}
exports.ExternalServiceError = ExternalServiceError;
const errorHandler = (error, req, res, next) => {
    let statusCode = 500;
    let message = 'Internal server error';
    let isOperational = false;
    if (error instanceof AppError) {
        statusCode = error.statusCode;
        message = error.message;
        isOperational = error.isOperational;
    }
    else if (error.name === 'ValidationError') {
        statusCode = 400;
        message = 'Validation failed';
    }
    else if (error.name === 'CastError') {
        statusCode = 400;
        message = 'Invalid data format';
    }
    else if (error.name === 'MongoError' && error.code === 11000) {
        statusCode = 409;
        message = 'Duplicate entry';
    }
    else if (error.name === 'JsonWebTokenError') {
        statusCode = 401;
        message = 'Invalid token';
    }
    else if (error.name === 'TokenExpiredError') {
        statusCode = 401;
        message = 'Token expired';
    }
    else if (error.name === 'SyntaxError') {
        statusCode = 400;
        message = 'Invalid JSON';
    }
    console.error('Error:', {
        message: error.message,
        stack: error.stack,
        statusCode,
        isOperational,
        url: req.url,
        method: req.method,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
    });
    res.status(statusCode).json({
        success: false,
        message,
        ...(process.env.NODE_ENV === 'development' && {
            stack: error.stack,
            error: error.message,
        }),
    });
};
exports.errorHandler = errorHandler;
const notFoundHandler = (req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`,
    });
};
exports.notFoundHandler = notFoundHandler;
const asyncHandler = (fn) => {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};
exports.asyncHandler = asyncHandler;
const createError = (message, statusCode = 500) => {
    return new AppError(message, statusCode);
};
exports.createError = createError;
const createValidationError = (message) => {
    return new ValidationError(message);
};
exports.createValidationError = createValidationError;
const createAuthenticationError = (message = 'Authentication failed') => {
    return new AuthenticationError(message);
};
exports.createAuthenticationError = createAuthenticationError;
const createAuthorizationError = (message = 'Access denied') => {
    return new AuthorizationError(message);
};
exports.createAuthorizationError = createAuthorizationError;
const createNotFoundError = (message = 'Resource not found') => {
    return new NotFoundError(message);
};
exports.createNotFoundError = createNotFoundError;
const createConflictError = (message = 'Resource already exists') => {
    return new ConflictError(message);
};
exports.createConflictError = createConflictError;
const createRateLimitError = (message = 'Too many requests') => {
    return new RateLimitError(message);
};
exports.createRateLimitError = createRateLimitError;
const createDatabaseError = (message = 'Database operation failed') => {
    return new DatabaseError(message);
};
exports.createDatabaseError = createDatabaseError;
const createExternalServiceError = (message = 'External service error') => {
    return new ExternalServiceError(message);
};
exports.createExternalServiceError = createExternalServiceError;
const sendErrorResponse = (res, error) => {
    res.status(error.statusCode).json({
        success: false,
        message: error.message,
    });
};
exports.sendErrorResponse = sendErrorResponse;
const sendSuccessResponse = (res, data, message = 'Success', statusCode = 200) => {
    res.status(statusCode).json({
        success: true,
        message,
        data,
    });
};
exports.sendSuccessResponse = sendSuccessResponse;
const sendValidationError = (res, errors) => {
    res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors,
    });
};
exports.sendValidationError = sendValidationError;
const sendUnauthorizedError = (res, message = 'Unauthorized') => {
    res.status(401).json({
        success: false,
        message,
    });
};
exports.sendUnauthorizedError = sendUnauthorizedError;
const sendForbiddenError = (res, message = 'Forbidden') => {
    res.status(403).json({
        success: false,
        message,
    });
};
exports.sendForbiddenError = sendForbiddenError;
const sendNotFoundError = (res, message = 'Not found') => {
    res.status(404).json({
        success: false,
        message,
    });
};
exports.sendNotFoundError = sendNotFoundError;
const sendConflictError = (res, message = 'Conflict') => {
    res.status(409).json({
        success: false,
        message,
    });
};
exports.sendConflictError = sendConflictError;
const sendRateLimitError = (res, message = 'Too many requests') => {
    res.status(429).json({
        success: false,
        message,
    });
};
exports.sendRateLimitError = sendRateLimitError;
const sendInternalServerError = (res, message = 'Internal server error') => {
    res.status(500).json({
        success: false,
        message,
    });
};
exports.sendInternalServerError = sendInternalServerError;
//# sourceMappingURL=errorHandler.js.map