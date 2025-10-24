/**
 * Validation middleware using Zod schemas
 */

import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';

// Login validation schema
export const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

// Register validation schema
export const registerSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be no more than 128 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/\d/, 'Password must contain at least one number')
    .regex(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/, 'Password must contain at least one special character'),
});

// Refresh token validation schema
export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

// Change password validation schema
export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string()
    .min(8, 'New password must be at least 8 characters')
    .max(128, 'New password must be no more than 128 characters')
    .regex(/[A-Z]/, 'New password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'New password must contain at least one lowercase letter')
    .regex(/\d/, 'New password must contain at least one number')
    .regex(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/, 'New password must contain at least one special character'),
});

// Forgot password validation schema
export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email format'),
});

// Reset password validation schema
export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  newPassword: z.string()
    .min(8, 'New password must be at least 8 characters')
    .max(128, 'New password must be no more than 128 characters')
    .regex(/[A-Z]/, 'New password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'New password must contain at least one lowercase letter')
    .regex(/\d/, 'New password must contain at least one number')
    .regex(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/, 'New password must contain at least one special character'),
});

// Verify email validation schema
export const verifyEmailSchema = z.object({
  token: z.string().min(1, 'Verification token is required'),
});

// Resend verification validation schema
export const resendVerificationSchema = z.object({
  email: z.string().email('Invalid email format'),
});

// Role creation validation schema
export const createRoleSchema = z.object({
  name: z.string().min(1, 'Role name is required').max(50, 'Role name must be no more than 50 characters'),
  description: z.string().max(200, 'Description must be no more than 200 characters').optional(),
  isActive: z.boolean().optional(),
});

// Role update validation schema
export const updateRoleSchema = z.object({
  name: z.string().min(1, 'Role name is required').max(50, 'Role name must be no more than 50 characters').optional(),
  description: z.string().max(200, 'Description must be no more than 200 characters').optional(),
  isActive: z.boolean().optional(),
});

// Permission creation validation schema
export const createPermissionSchema = z.object({
  name: z.string().min(1, 'Permission name is required').max(100, 'Permission name must be no more than 100 characters'),
  resource: z.string().min(1, 'Resource is required').max(50, 'Resource must be no more than 50 characters'),
  action: z.string().min(1, 'Action is required').max(50, 'Action must be no more than 50 characters'),
  description: z.string().max(200, 'Description must be no more than 200 characters').optional(),
  isActive: z.boolean().optional(),
});

// Permission update validation schema
export const updatePermissionSchema = z.object({
  name: z.string().min(1, 'Permission name is required').max(100, 'Permission name must be no more than 100 characters').optional(),
  resource: z.string().min(1, 'Resource is required').max(50, 'Resource must be no more than 50 characters').optional(),
  action: z.string().min(1, 'Action is required').max(50, 'Action must be no more than 50 characters').optional(),
  description: z.string().max(200, 'Description must be no more than 200 characters').optional(),
  isActive: z.boolean().optional(),
});

// Assign role validation schema
export const assignRoleSchema = z.object({
  roleId: z.string().min(1, 'Role ID is required'),
});

// Assign permission validation schema
export const assignPermissionSchema = z.object({
  permissionId: z.string().min(1, 'Permission ID is required'),
});

// Check permission validation schema
export const checkPermissionSchema = z.object({
  permission: z.string().min(1, 'Permission is required'),
});

// Password strength check validation schema
export const passwordStrengthSchema = z.object({
  password: z.string().min(1, 'Password is required'),
});

// Generate password validation schema
export const generatePasswordSchema = z.object({
  length: z.number().min(8, 'Password length must be at least 8').max(128, 'Password length must be no more than 128').optional(),
});

// Generic validation middleware factory
export const validate = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errors = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
        }));

        res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors,
        });
        return;
      }

      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  };
};

// Query parameter validation
export const validateQuery = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse(req.query);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errors = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
        }));

        res.status(400).json({
          success: false,
          message: 'Query validation failed',
          errors,
        });
        return;
      }

      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  };
};

// Parameter validation
export const validateParams = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse(req.params);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errors = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
        }));

        res.status(400).json({
          success: false,
          message: 'Parameter validation failed',
          errors,
        });
        return;
      }

      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  };
};

// ID validation schema
export const idSchema = z.object({
  id: z.string().min(1, 'ID is required'),
});

// Role ID validation schema
export const roleIdSchema = z.object({
  id: z.string().min(1, 'Role ID is required'),
});

// Permission ID validation schema
export const permissionIdSchema = z.object({
  id: z.string().min(1, 'Permission ID is required'),
});

// User ID validation schema
export const userIdSchema = z.object({
  id: z.string().min(1, 'User ID is required'),
});

// Session ID validation schema
export const sessionIdSchema = z.object({
  id: z.string().min(1, 'Session ID is required'),
});

// Resource query validation schema
export const resourceQuerySchema = z.object({
  resource: z.string().optional(),
});

// Pagination query validation schema
export const paginationQuerySchema = z.object({
  page: z.string().regex(/^\d+$/, 'Page must be a number').optional(),
  limit: z.string().regex(/^\d+$/, 'Limit must be a number').optional(),
  sort: z.string().optional(),
  order: z.enum(['asc', 'desc']).optional(),
});

// Search query validation schema
export const searchQuerySchema = z.object({
  q: z.string().optional(),
  search: z.string().optional(),
});
