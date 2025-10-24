/**
 * Authentication Middleware
 */

import { Request, Response, NextFunction } from 'express';
import axios from 'axios';
// import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    permissions: string[];
  };
}

export interface ServiceAuthRequest extends Request {
  service?: {
    name: string;
    token: string;
  };
}

/**
 * JWT Authentication Middleware
 */
export const authMiddleware = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        error: 'Authorization header with Bearer token is required'
      });
      return;
    }

    const token = authHeader.substring(7);
    const authServiceUrl = process.env['AUTH_SERVICE_URL'] || 'http://localhost:6002';

    try {
      // Verify token with Auth Service
      const response = await axios.get(`${authServiceUrl}/api/auth/verify`, {
        headers: {
          Authorization: `Bearer ${token}`
        },
        timeout: 5000
      });

      if (response.data.success) {
        req.user = response.data.user;
        next();
      } else {
        res.status(401).json({
          success: false,
          error: 'Invalid token'
        });
      }
    } catch (error) {
      console.error('Auth service verification failed:', error);
      res.status(401).json({
        success: false,
        error: 'Token verification failed'
      });
    }
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({
      success: false,
      error: 'Authentication error'
    });
  }
};

/**
 * Service Authentication Middleware
 */
export const serviceAuthMiddleware = async (
  req: ServiceAuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const serviceToken = req.headers['x-service-token'] as string;
    const serviceName = req.headers['x-service-name'] as string;

    if (!serviceToken || !serviceName) {
      res.status(401).json({
        success: false,
        error: 'Service token and name are required'
      });
      return;
    }

    // Verify service token (simplified - in production, use proper service authentication)
    const validServices = ['user-service', 'auth-service', 'email-service'];
    
    if (!validServices.includes(serviceName)) {
      res.status(401).json({
        success: false,
        error: 'Invalid service name'
      });
      return;
    }

    // In production, verify the service token with a shared secret or JWT
    req.service = {
      name: serviceName,
      token: serviceToken
    };

    next();
  } catch (error) {
    console.error('Service auth middleware error:', error);
    res.status(500).json({
      success: false,
      error: 'Service authentication error'
    });
  }
};

/**
 * Optional Authentication Middleware
 */
export const optionalAuthMiddleware = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // No token provided, continue without authentication
      next();
      return;
    }

    const token = authHeader.substring(7);
    const authServiceUrl = process.env['AUTH_SERVICE_URL'] || 'http://localhost:6002';

    try {
      // Try to verify token with Auth Service
      const response = await axios.get(`${authServiceUrl}/api/auth/verify`, {
        headers: {
          Authorization: `Bearer ${token}`
        },
        timeout: 5000
      });

      if (response.data.success) {
        req.user = response.data.user;
      }
    } catch (error) {
      // Token verification failed, but continue without authentication
      console.warn('Optional auth verification failed:', error);
    }

    next();
  } catch (error) {
    console.error('Optional auth middleware error:', error);
    next();
  }
};

/**
 * Role-based Authorization Middleware
 */
export const requireRole = (roles: string | string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
      return;
    }

    const userRole = req.user.role;
    const requiredRoles = Array.isArray(roles) ? roles : [roles];

    if (!requiredRoles.includes(userRole)) {
      res.status(403).json({
        success: false,
        error: 'Insufficient permissions'
      });
      return;
    }

    next();
  };
};

/**
 * Permission-based Authorization Middleware
 */
export const requirePermission = (permissions: string | string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
      return;
    }

    const userPermissions = req.user.permissions || [];
    const requiredPermissions = Array.isArray(permissions) ? permissions : [permissions];

    const hasPermission = requiredPermissions.every(permission =>
      userPermissions.includes(permission)
    );

    if (!hasPermission) {
      res.status(403).json({
        success: false,
        error: 'Insufficient permissions'
      });
      return;
    }

    next();
  };
};

/**
 * Admin Only Middleware
 */
export const adminOnly = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      error: 'Authentication required'
    });
    return;
  }

  if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
    res.status(403).json({
      success: false,
      error: 'Admin access required'
    });
    return;
  }

  next();
};

/**
 * Super Admin Only Middleware
 */
export const superAdminOnly = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      error: 'Authentication required'
    });
    return;
  }

  if (req.user.role !== 'super_admin') {
    res.status(403).json({
      success: false,
      error: 'Super admin access required'
    });
    return;
  }

  next();
};

/**
 * Email Service Specific Permissions
 */
export const requireEmailPermission = (permission: string) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
      return;
    }

    const userPermissions = req.user.permissions || [];
    const emailPermission = `email-service:${permission}`;

    if (!userPermissions.includes(emailPermission) && 
        !userPermissions.includes('email-service:manage') &&
        req.user.role !== 'super_admin') {
      res.status(403).json({
        success: false,
        error: `Permission required: ${emailPermission}`
      });
      return;
    }

    next();
  };
};
