"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createDatabaseError = exports.createProviderError = exports.createServiceError = exports.createValidationError = exports.createSuccessResponse = exports.createErrorResponse = exports.gracefulShutdown = exports.uncaughtExceptionHandler = exports.unhandledRejectionHandler = exports.notFoundHandler = exports.asyncHandler = exports.errorHandler = exports.DatabaseError = exports.ProviderError = exports.ServiceError = exports.RateLimitError = exports.ConflictError = exports.NotFoundError = exports.AuthorizationError = exports.AuthenticationError = exports.ValidationError = void 0;
class ValidationError extends Error {
    constructor(message) {
        super(message);
        this.statusCode = 400;
        this.isOperational = true;
        this.name = 'ValidationError';
    }
}
exports.ValidationError = ValidationError;
class AuthenticationError extends Error {
    constructor(message = 'Authentication failed') {
        super(message);
        this.statusCode = 401;
        this.isOperational = true;
        this.name = 'AuthenticationError';
    }
}
exports.AuthenticationError = AuthenticationError;
class AuthorizationError extends Error {
    constructor(message = 'Access denied') {
        super(message);
        this.statusCode = 403;
        this.isOperational = true;
        this.name = 'AuthorizationError';
    }
}
exports.AuthorizationError = AuthorizationError;
class NotFoundError extends Error {
    constructor(message = 'Resource not found') {
        super(message);
        this.statusCode = 404;
        this.isOperational = true;
        this.name = 'NotFoundError';
    }
}
exports.NotFoundError = NotFoundError;
class ConflictError extends Error {
    constructor(message = 'Resource conflict') {
        super(message);
        this.statusCode = 409;
        this.isOperational = true;
        this.name = 'ConflictError';
    }
}
exports.ConflictError = ConflictError;
class RateLimitError extends Error {
    constructor(message = 'Rate limit exceeded') {
        super(message);
        this.statusCode = 429;
        this.isOperational = true;
        this.name = 'RateLimitError';
    }
}
exports.RateLimitError = RateLimitError;
class ServiceError extends Error {
    constructor(message = 'Service error') {
        super(message);
        this.statusCode = 500;
        this.isOperational = true;
        this.name = 'ServiceError';
    }
}
exports.ServiceError = ServiceError;
class ProviderError extends Error {
    constructor(message = 'Email provider error') {
        super(message);
        this.statusCode = 502;
        this.isOperational = true;
        this.name = 'ProviderError';
    }
}
exports.ProviderError = ProviderError;
class DatabaseError extends Error {
    constructor(message = 'Database error') {
        super(message);
        this.statusCode = 500;
        this.isOperational = true;
        this.name = 'DatabaseError';
    }
}
exports.DatabaseError = DatabaseError;
const errorHandler = (error, _req, res, _next) => {
    let statusCode = error.statusCode || 500;
    let message = error.message || 'Internal Server Error';
    let isOperational = error.isOperational || false;
    if (error.name === 'ValidationError') {
        statusCode = 400;
        isOperational = true;
    }
    else if (error.name === 'CastError') {
        statusCode = 400;
        message = 'Invalid ID format';
        isOperational = true;
    }
    else if (error.name === 'JsonWebTokenError') {
        statusCode = 401;
        message = 'Invalid token';
        isOperational = true;
    }
    else if (error.name === 'TokenExpiredError') {
        statusCode = 401;
        message = 'Token expired';
        isOperational = true;
    }
    else if (error.name === 'MulterError') {
        statusCode = 400;
        message = 'File upload error';
        isOperational = true;
    }
    else if (error.name === 'SyntaxError' && 'body' in error) {
        statusCode = 400;
        message = 'Invalid JSON format';
        isOperational = true;
    }
    const errorLog = {
        timestamp: new Date().toISOString(),
        method: _req.method,
        url: _req.url,
        statusCode,
        message,
        stack: error.stack,
        userAgent: _req.get('User-Agent'),
        ip: _req.ip,
        isOperational
    };
    if (process.env['NODE_ENV'] === 'development') {
        console.error('Error Details:', errorLog);
    }
    else {
        console.error('Error:', {
            timestamp: errorLog.timestamp,
            method: errorLog.method,
            url: errorLog.url,
            statusCode: errorLog.statusCode,
            message: errorLog.message,
            isOperational: errorLog.isOperational
        });
    }
    const response = {
        success: false,
        error: message,
        timestamp: new Date().toISOString()
    };
    if (process.env['NODE_ENV'] === 'development') {
        response.stack = error.stack;
        response.details = errorLog;
    }
    if (statusCode === 429) {
        response.retryAfter = 60;
    }
    res.status(statusCode).json(response);
};
exports.errorHandler = errorHandler;
const asyncHandler = (fn) => {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};
exports.asyncHandler = asyncHandler;
const notFoundHandler = (req, _res, next) => {
    const error = new NotFoundError(`Route ${req.originalUrl} not found`);
    next(error);
};
exports.notFoundHandler = notFoundHandler;
const unhandledRejectionHandler = (reason, promise) => {
    console.error('Unhandled Promise Rejection:', reason);
    const errorLog = {
        timestamp: new Date().toISOString(),
        reason: reason?.message || reason,
        stack: reason?.stack,
        promise: promise.toString()
    };
    console.error('Unhandled Rejection Details:', errorLog);
};
exports.unhandledRejectionHandler = unhandledRejectionHandler;
const uncaughtExceptionHandler = (error) => {
    console.error('Uncaught Exception:', error);
    const errorLog = {
        timestamp: new Date().toISOString(),
        message: error.message,
        stack: error.stack
    };
    console.error('Uncaught Exception Details:', errorLog);
    process.exit(1);
};
exports.uncaughtExceptionHandler = uncaughtExceptionHandler;
const gracefulShutdown = (server, signal) => {
    console.log(`Received ${signal}. Starting graceful shutdown...`);
    server.close(() => {
        console.log('HTTP server closed');
        process.exit(0);
    });
    setTimeout(() => {
        console.error('Could not close connections in time, forcefully shutting down');
        process.exit(1);
    }, 30000);
};
exports.gracefulShutdown = gracefulShutdown;
const createErrorResponse = (message, statusCode = 500, details) => {
    return {
        success: false,
        error: message,
        statusCode,
        timestamp: new Date().toISOString(),
        ...(details && { details })
    };
};
exports.createErrorResponse = createErrorResponse;
const createSuccessResponse = (data, message, _statusCode = 200) => {
    return {
        success: true,
        data,
        ...(message && { message }),
        timestamp: new Date().toISOString()
    };
};
exports.createSuccessResponse = createSuccessResponse;
const createValidationError = (field, message) => {
    return new ValidationError(`${field}: ${message}`);
};
exports.createValidationError = createValidationError;
const createServiceError = (service, message) => {
    return new ServiceError(`${service} service error: ${message}`);
};
exports.createServiceError = createServiceError;
const createProviderError = (provider, message) => {
    return new ProviderError(`${provider} provider error: ${message}`);
};
exports.createProviderError = createProviderError;
const createDatabaseError = (operation, message) => {
    return new DatabaseError(`Database ${operation} error: ${message}`);
};
exports.createDatabaseError = createDatabaseError;
//# sourceMappingURL=errorHandler.js.map