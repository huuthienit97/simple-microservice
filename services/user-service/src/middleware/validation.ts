import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';

// Validation schemas
export const createUserSchema = z.object({
  email: z.string().email('Invalid email format'),
  name: z.string().min(2, 'Name must be at least 2 characters').max(100, 'Name must be less than 100 characters'),
  avatar: z.string().url('Invalid avatar URL').optional(),
  phone: z.string().min(10, 'Phone must be at least 10 characters').max(20, 'Phone must be less than 20 characters').optional(),
  role: z.enum(['USER', 'ADMIN', 'SUPER_ADMIN']).optional(),
  isActive: z.boolean().optional(),
  isEmailVerified: z.boolean().optional(),
  emailVerifiedAt: z.string().datetime().optional(),
  preferences: z.any().optional(),
  metadata: z.any().optional()
});

export const updateUserSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100, 'Name must be less than 100 characters').optional(),
  avatar: z.string().url('Invalid avatar URL').optional(),
  phone: z.string().min(10, 'Phone must be at least 10 characters').max(20, 'Phone must be less than 20 characters').optional(),
  role: z.enum(['USER', 'ADMIN', 'SUPER_ADMIN']).optional(),
  isActive: z.boolean().optional(),
  isEmailVerified: z.boolean().optional(),
  emailVerifiedAt: z.string().datetime().optional(),
  preferences: z.any().optional(),
  metadata: z.any().optional()
});

export const userFiltersSchema = z.object({
  role: z.enum(['USER', 'ADMIN', 'SUPER_ADMIN']).optional(),
  isActive: z.string().transform(val => val === 'true').optional(),
  isEmailVerified: z.string().transform(val => val === 'true').optional(),
  search: z.string().min(1, 'Search term must be at least 1 character').optional()
});

export const paginationSchema = z.object({
  page: z.string().transform(val => parseInt(val)).refine(val => val > 0, 'Page must be greater than 0').optional(),
  limit: z.string().transform(val => parseInt(val)).refine(val => val > 0 && val <= 100, 'Limit must be between 1 and 100').optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional()
});

export const userIdSchema = z.object({
  id: z.string().min(1, 'User ID is required')
});

// Validation middleware factory
export function validateRequest(schema: z.ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      // Validate request body, query, or params based on schema
      let dataToValidate;
      
      if (schema === createUserSchema || schema === updateUserSchema) {
        dataToValidate = req.body;
      } else if (schema === userFiltersSchema || schema === paginationSchema) {
        dataToValidate = req.query;
      } else if (schema === userIdSchema) {
        dataToValidate = req.params;
      } else {
        dataToValidate = req.body;
      }

      const validatedData = schema.parse(dataToValidate);
      
      // Replace the original data with validated data
      if (schema === createUserSchema || schema === updateUserSchema) {
        req.body = validatedData;
      } else if (schema === userFiltersSchema || schema === paginationSchema) {
        req.query = validatedData;
      } else if (schema === userIdSchema) {
        req.params = validatedData;
      }

      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errorMessages = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message
        }));

        res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: errorMessages
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: 'Validation error'
      });
    }
  };
}

// Specific validation middlewares
export const validateCreateUser = validateRequest(createUserSchema);
export const validateUpdateUser = validateRequest(updateUserSchema);
export const validateUserFilters = validateRequest(userFiltersSchema);
export const validatePagination = validateRequest(paginationSchema);
export const validateUserId = validateRequest(userIdSchema);

// Email validation helper
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Phone validation helper
export function isValidPhone(phone: string): boolean {
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
  return phoneRegex.test(phone);
}

// Role validation helper
export function isValidRole(role: string): boolean {
  return ['USER', 'ADMIN', 'SUPER_ADMIN'].includes(role);
}

// ID validation helper
export function isValidId(id: string): boolean {
  return Boolean(id && typeof id === 'string' && id.length > 0);
}
