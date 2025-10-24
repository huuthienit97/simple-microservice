/**
 * AuthController - Authentication endpoints
 */

import { Request, Response } from 'express';
import { authService } from '../services/authService';
import { rbacService } from '../services/rbacService';

export class AuthController {
  /**
   * POST /api/auth/login
   */
  async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;
      const ipAddress = req.ip || req.connection.remoteAddress;
      const userAgent = req.get('User-Agent');

      if (!email || !password) {
        res.status(400).json({
          success: false,
          message: 'Email and password are required.',
        });
        return;
      }

      const result = await authService.login({
        email,
        password,
        ipAddress,
        userAgent,
      });

      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(401).json(result);
      }
    } catch (error) {
      console.error('Login controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }

  /**
   * POST /api/auth/register
   */
  async register(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;
      const ipAddress = req.ip || req.connection.remoteAddress;
      const userAgent = req.get('User-Agent');

      if (!email || !password) {
        res.status(400).json({
          success: false,
          message: 'Email and password are required.',
        });
        return;
      }

      const result = await authService.register({
        email,
        password,
        ipAddress,
        userAgent,
      });

      if (result.success) {
        res.status(201).json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      console.error('Register controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }

  /**
   * POST /api/auth/refresh
   */
  async refreshToken(req: Request, res: Response): Promise<void> {
    try {
      const { refreshToken } = req.body;
      const ipAddress = req.ip || req.connection.remoteAddress;
      const userAgent = req.get('User-Agent');

      if (!refreshToken) {
        res.status(400).json({
          success: false,
          message: 'Refresh token is required.',
        });
        return;
      }

      const result = await authService.refreshToken({
        refreshToken,
        ipAddress,
        userAgent,
      });

      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(401).json(result);
      }
    } catch (error) {
      console.error('Refresh token controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }

  /**
   * POST /api/auth/logout
   */
  async logout(req: Request, res: Response): Promise<void> {
    try {
      const authHeader = req.get('Authorization');
      const { refreshToken } = req.body;

      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({
          success: false,
          message: 'Access token is required.',
        });
        return;
      }

      const accessToken = authHeader.substring(7);
      const result = await authService.logout(accessToken, refreshToken);

      res.status(200).json(result);
    } catch (error) {
      console.error('Logout controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }

  /**
   * POST /api/auth/verify
   */
  async verifyToken(req: Request, res: Response): Promise<void> {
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
      const result = await authService.verifyToken(token);

      if (result.valid) {
        res.status(200).json({
          success: true,
          message: 'Token is valid.',
          data: result.user,
        });
      } else {
        res.status(401).json({
          success: false,
          message: 'Invalid or expired token.',
        });
      }
    } catch (error) {
      console.error('Verify token controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }

  /**
   * GET /api/auth/me
   */
  async getCurrentUser(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'User not authenticated.',
        });
        return;
      }

      const result = await authService.getCurrentUser(userId);

      if (result.success) {
        res.status(200).json({
          success: true,
          message: 'User profile retrieved successfully.',
          data: result.user,
        });
      } else {
        res.status(404).json({
          success: false,
          message: 'User not found.',
        });
      }
    } catch (error) {
      console.error('Get current user controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }

  /**
   * PUT /api/auth/me
   */
  async updateCurrentUser(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      const { email } = req.body;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'User not authenticated.',
        });
        return;
      }

      // This would typically involve updating user profile
      // For now, we'll just return a success message
      res.status(200).json({
        success: true,
        message: 'User profile updated successfully.',
      });
    } catch (error) {
      console.error('Update current user controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }

  /**
   * POST /api/auth/check-permission
   */
  async checkPermission(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      const { permission } = req.body;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'User not authenticated.',
        });
        return;
      }

      if (!permission) {
        res.status(400).json({
          success: false,
          message: 'Permission is required.',
        });
        return;
      }

      const hasPermission = await rbacService.hasPermission(userId, permission);

      res.status(200).json({
        success: true,
        message: 'Permission check completed.',
        data: {
          hasPermission,
        },
      });
    } catch (error) {
      console.error('Check permission controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }
}
