/**
 * Error Handler Middleware
 */

import { Request, Response, NextFunction } from 'express';

export interface AppError extends Error {
  statusCode?: number;
  isOperational?: boolean;
}

/**
 * Custom Error Classes
 */
export class ValidationError extends Error {
  statusCode: number = 400;
  isOperational: boolean = true;

  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class AuthenticationError extends Error {
  statusCode: number = 401;
  isOperational: boolean = true;

  constructor(message: string = 'Authentication failed') {
    super(message);
    this.name = 'AuthenticationError';
  }
}

export class AuthorizationError extends Error {
  statusCode: number = 403;
  isOperational: boolean = true;

  constructor(message: string = 'Access denied') {
    super(message);
    this.name = 'AuthorizationError';
  }
}

export class NotFoundError extends Error {
  statusCode: number = 404;
  isOperational: boolean = true;

  constructor(message: string = 'Resource not found') {
    super(message);
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends Error {
  statusCode: number = 409;
  isOperational: boolean = true;

  constructor(message: string = 'Resource conflict') {
    super(message);
    this.name = 'ConflictError';
  }
}

export class RateLimitError extends Error {
  statusCode: number = 429;
  isOperational: boolean = true;

  constructor(message: string = 'Rate limit exceeded') {
    super(message);
    this.name = 'RateLimitError';
  }
}

export class ServiceError extends Error {
  statusCode: number = 500;
  isOperational: boolean = true;

  constructor(message: string = 'Service error') {
    super(message);
    this.name = 'ServiceError';
  }
}

export class ProviderError extends Error {
  statusCode: number = 502;
  isOperational: boolean = true;

  constructor(message: string = 'Email provider error') {
    super(message);
    this.name = 'ProviderError';
  }
}

export class DatabaseError extends Error {
  statusCode: number = 500;
  isOperational: boolean = true;

  constructor(message: string = 'Database error') {
    super(message);
    this.name = 'DatabaseError';
  }
}

/**
 * Error Handler Middleware
 */
export const errorHandler = (
  error: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  let statusCode = error.statusCode || 500;
  let message = error.message || 'Internal Server Error';
  let isOperational = error.isOperational || false;

  // Handle specific error types
  if (error.name === 'ValidationError') {
    statusCode = 400;
    isOperational = true;
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid ID format';
    isOperational = true;
  } else if (error.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
    isOperational = true;
  } else if (error.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
    isOperational = true;
  } else if (error.name === 'MulterError') {
    statusCode = 400;
    message = 'File upload error';
    isOperational = true;
  } else if (error.name === 'SyntaxError' && 'body' in error) {
    statusCode = 400;
    message = 'Invalid JSON format';
    isOperational = true;
  }

  // Log error details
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

  // Log error based on environment
  if (process.env['NODE_ENV'] === 'development') {
    console.error('Error Details:', errorLog);
  } else {
    console.error('Error:', {
      timestamp: errorLog.timestamp,
      method: errorLog.method,
      url: errorLog.url,
      statusCode: errorLog.statusCode,
      message: errorLog.message,
      isOperational: errorLog.isOperational
    });
  }

  // Send error response
  const response: any = {
    success: false,
    error: message,
    timestamp: new Date().toISOString()
  };

  // Add additional details in development
  if (process.env['NODE_ENV'] === 'development') {
    response.stack = error.stack;
    response.details = errorLog;
  }

  // Add retry information for rate limit errors
  if (statusCode === 429) {
    response.retryAfter = 60; // Default retry after 60 seconds
  }

  res.status(statusCode).json(response);
};

/**
 * Async Error Handler Wrapper
 */
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * 404 Handler
 */
export const notFoundHandler = (req: Request, _res: Response, next: NextFunction): void => {
  const error = new NotFoundError(`Route ${req.originalUrl} not found`);
  next(error);
};

/**
 * Unhandled Promise Rejection Handler
 */
export const unhandledRejectionHandler = (reason: any, promise: Promise<any>): void => {
  console.error('Unhandled Promise Rejection:', reason);
  
  // Log the error
  const errorLog = {
    timestamp: new Date().toISOString(),
    reason: reason?.message || reason,
    stack: reason?.stack,
    promise: promise.toString()
  };

  console.error('Unhandled Rejection Details:', errorLog);
};

/**
 * Uncaught Exception Handler
 */
export const uncaughtExceptionHandler = (error: Error): void => {
  console.error('Uncaught Exception:', error);
  
  // Log the error
  const errorLog = {
    timestamp: new Date().toISOString(),
    message: error.message,
    stack: error.stack
  };

  console.error('Uncaught Exception Details:', errorLog);
  
  // Exit the process
  process.exit(1);
};

/**
 * Graceful Shutdown Handler
 */
export const gracefulShutdown = (server: any, signal: string): void => {
  console.log(`Received ${signal}. Starting graceful shutdown...`);
  
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });

  // Force close after 30 seconds
  setTimeout(() => {
    console.error('Could not close connections in time, forcefully shutting down');
    process.exit(1);
  }, 30000);
};

/**
 * Error Response Helper
 */
export const createErrorResponse = (
  message: string,
  statusCode: number = 500,
  details?: any
): any => {
  return {
    success: false,
    error: message,
    statusCode,
    timestamp: new Date().toISOString(),
    ...(details && { details })
  };
};

/**
 * Success Response Helper
 */
export const createSuccessResponse = (
  data: any,
  message?: string,
  _statusCode: number = 200
): any => {
  return {
    success: true,
    data,
    ...(message && { message }),
    timestamp: new Date().toISOString()
  };
};

/**
 * Validation Error Helper
 */
export const createValidationError = (field: string, message: string): ValidationError => {
  return new ValidationError(`${field}: ${message}`);
};

/**
 * Service Error Helper
 */
export const createServiceError = (service: string, message: string): ServiceError => {
  return new ServiceError(`${service} service error: ${message}`);
};

/**
 * Provider Error Helper
 */
export const createProviderError = (provider: string, message: string): ProviderError => {
  return new ProviderError(`${provider} provider error: ${message}`);
};

/**
 * Database Error Helper
 */
export const createDatabaseError = (operation: string, message: string): DatabaseError => {
  return new DatabaseError(`Database ${operation} error: ${message}`);
};
