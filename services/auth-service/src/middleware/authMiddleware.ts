/**
 * Authentication middleware
 */

import { Request, Response, NextFunction } from 'express';
import { tokenService } from '../services/tokenService';

// Extend Request interface to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role?: string;
        permissions?: string[];
      };
    }
  }
}

/**
 * Middleware to authenticate JWT token
 */
export const authenticateToken = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.get('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        message: 'Access token is required.',
      });
      return;
    }

    const token = authHeader.substring(7);
    const result = await tokenService.verifyAccessToken(token);

    if (!result) {
      res.status(401).json({
        success: false,
        message: 'Invalid or expired token.',
      });
      return;
    }

    // Add user info to request
    req.user = {
      id: result.userId,
      email: result.email,
      role: result.role,
      permissions: result.permissions,
    };

    next();
  } catch (error) {
    console.error('Authentication middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error.',
    });
  }
};

/**
 * Middleware to authenticate token (optional)
 */
export const authenticateTokenOptional = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.get('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      next();
      return;
    }

    const token = authHeader.substring(7);
    const result = await tokenService.verifyAccessToken(token);

    if (result) {
      req.user = {
        id: result.userId,
        email: result.email,
        role: result.role,
        permissions: result.permissions,
      };
    }

    next();
  } catch (error) {
    console.error('Optional authentication middleware error:', error);
    next();
  }
};

/**
 * Middleware to require authentication
 */
export const requireAuth = (req: Request, res: Response, next: NextFunction): void => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: 'Authentication required.',
    });
    return;
  }
  next();
};

/**
 * Middleware to require specific role
 */
export const requireRole = (roles: string | string[]) => {
  const allowedRoles = Array.isArray(roles) ? roles : [roles];
  
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
      return;
    }

    if (!req.user.role || !allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: 'Insufficient permissions.',
      });
      return;
    }

    next();
  };
};

/**
 * Middleware to require admin role
 */
export const requireAdmin = requireRole(['ADMIN', 'SUPER_ADMIN']);

/**
 * Middleware to require super admin role
 */
export const requireSuperAdmin = requireRole('SUPER_ADMIN');

/**
 * Middleware to require specific permission
 */
export const requirePermission = (permission: string) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
      return;
    }

    if (!req.user.permissions || !req.user.permissions.includes(permission)) {
      res.status(403).json({
        success: false,
        message: 'Insufficient permissions.',
      });
      return;
    }

    next();
  };
};

/**
 * Middleware to require any of the specified permissions
 */
export const requireAnyPermission = (permissions: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
      return;
    }

    if (!req.user.permissions || !permissions.some(permission => req.user!.permissions!.includes(permission))) {
      res.status(403).json({
        success: false,
        message: 'Insufficient permissions.',
      });
      return;
    }

    next();
  };
};

/**
 * Middleware to require all of the specified permissions
 */
export const requireAllPermissions = (permissions: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
      return;
    }

    if (!req.user.permissions || !permissions.every(permission => req.user!.permissions!.includes(permission))) {
      res.status(403).json({
        success: false,
        message: 'Insufficient permissions.',
      });
      return;
    }

    next();
  };
};

/**
 * Middleware to check if user can access resource
 */
export const requireResourceAccess = (resource: string, action: string) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
      return;
    }

    const permission = `${resource}:${action}`;
    if (!req.user.permissions || !req.user.permissions.includes(permission)) {
      res.status(403).json({
        success: false,
        message: 'Insufficient permissions.',
      });
      return;
    }

    next();
  };
};

/**
 * Middleware to check if user is accessing their own resource
 */
export const requireOwnershipOrAdmin = (req: Request, res: Response, next: NextFunction): void => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: 'Authentication required.',
    });
    return;
  }

  const resourceUserId = req.params.id || req.params.userId;
  const isAdmin = req.user.role === 'ADMIN' || req.user.role === 'SUPER_ADMIN';
  const isOwner = req.user.id === resourceUserId;

  if (!isOwner && !isAdmin) {
    res.status(403).json({
      success: false,
      message: 'Access denied. You can only access your own resources.',
    });
    return;
  }

  next();
};

/**
 * Middleware to extract user ID from token (for service-to-service communication)
 */
export const extractUserId = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.get('Authorization');
  
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    // In a real implementation, you would verify the token here
    // For now, we'll just extract the user ID from the token payload
    try {
      const tokenParts = token.split('.');
      if (tokenParts.length !== 3) {
        return;
      }
      const payload = JSON.parse(Buffer.from(tokenParts[1]!, 'base64').toString());
      req.user = {
        id: payload.userId,
        email: payload.email,
        role: payload.role,
        permissions: payload.permissions,
      };
    } catch (error) {
      // Token parsing failed, continue without user info
    }
  }
  
  next();
};
