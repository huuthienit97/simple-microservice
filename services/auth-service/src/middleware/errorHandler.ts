/**
 * Error handling middleware
 */

import { Request, Response, NextFunction } from 'express';

// Custom error classes
export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode: number = 500, isOperational: boolean = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;

    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400);
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = 'Authentication failed') {
    super(message, 401);
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = 'Access denied') {
    super(message, 403);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found') {
    super(message, 404);
  }
}

export class ConflictError extends AppError {
  constructor(message: string = 'Resource already exists') {
    super(message, 409);
  }
}

export class RateLimitError extends AppError {
  constructor(message: string = 'Too many requests') {
    super(message, 429);
  }
}

export class DatabaseError extends AppError {
  constructor(message: string = 'Database operation failed') {
    super(message, 500);
  }
}

export class ExternalServiceError extends AppError {
  constructor(message: string = 'External service error') {
    super(message, 502);
  }
}

// Error handler middleware
export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  let statusCode = 500;
  let message = 'Internal server error';
  let isOperational = false;

  // Handle known error types
  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
    isOperational = error.isOperational;
  } else if (error.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid data format';
  } else if (error.name === 'MongoError' && (error as any).code === 11000) {
    statusCode = 409;
    message = 'Duplicate entry';
  } else if (error.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  } else if (error.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
  } else if (error.name === 'SyntaxError') {
    statusCode = 400;
    message = 'Invalid JSON';
  }

  // Log error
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

  // Send error response
  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && {
      stack: error.stack,
      error: error.message,
    }),
  });
};

// 404 handler
export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
};

// Async error wrapper
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// Error factory functions
export const createError = (message: string, statusCode: number = 500): AppError => {
  return new AppError(message, statusCode);
};

export const createValidationError = (message: string): ValidationError => {
  return new ValidationError(message);
};

export const createAuthenticationError = (message: string = 'Authentication failed'): AuthenticationError => {
  return new AuthenticationError(message);
};

export const createAuthorizationError = (message: string = 'Access denied'): AuthorizationError => {
  return new AuthorizationError(message);
};

export const createNotFoundError = (message: string = 'Resource not found'): NotFoundError => {
  return new NotFoundError(message);
};

export const createConflictError = (message: string = 'Resource already exists'): ConflictError => {
  return new ConflictError(message);
};

export const createRateLimitError = (message: string = 'Too many requests'): RateLimitError => {
  return new RateLimitError(message);
};

export const createDatabaseError = (message: string = 'Database operation failed'): DatabaseError => {
  return new DatabaseError(message);
};

export const createExternalServiceError = (message: string = 'External service error'): ExternalServiceError => {
  return new ExternalServiceError(message);
};

// Error response helper
export const sendErrorResponse = (res: Response, error: AppError): void => {
  res.status(error.statusCode).json({
    success: false,
    message: error.message,
  });
};

// Success response helper
export const sendSuccessResponse = (res: Response, data: any, message: string = 'Success', statusCode: number = 200): void => {
  res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

// Validation error helper
export const sendValidationError = (res: Response, errors: any[]): void => {
  res.status(400).json({
    success: false,
    message: 'Validation failed',
    errors,
  });
};

// Unauthorized error helper
export const sendUnauthorizedError = (res: Response, message: string = 'Unauthorized'): void => {
  res.status(401).json({
    success: false,
    message,
  });
};

// Forbidden error helper
export const sendForbiddenError = (res: Response, message: string = 'Forbidden'): void => {
  res.status(403).json({
    success: false,
    message,
  });
};

// Not found error helper
export const sendNotFoundError = (res: Response, message: string = 'Not found'): void => {
  res.status(404).json({
    success: false,
    message,
  });
};

// Conflict error helper
export const sendConflictError = (res: Response, message: string = 'Conflict'): void => {
  res.status(409).json({
    success: false,
    message,
  });
};

// Rate limit error helper
export const sendRateLimitError = (res: Response, message: string = 'Too many requests'): void => {
  res.status(429).json({
    success: false,
    message,
  });
};

// Internal server error helper
export const sendInternalServerError = (res: Response, message: string = 'Internal server error'): void => {
  res.status(500).json({
    success: false,
    message,
  });
};
