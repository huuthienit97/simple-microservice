import { Request, Response } from 'express';
import { UserService } from '../services/userService';
import { UserFilters, PaginationOptions } from '../models/userModel';

export class UserController {
  private userService: UserService;

  constructor(userService: UserService) {
    this.userService = userService;
  }

  async getUsers(req: Request, res: Response): Promise<void> {
    try {
      const filters: UserFilters = {
        role: req.query.role as any,
        isActive: req.query.isActive ? req.query.isActive === 'true' : undefined,
        isEmailVerified: req.query.isEmailVerified ? req.query.isEmailVerified === 'true' : undefined,
        search: req.query.search as string
      };

      const pagination: PaginationOptions = {
        page: req.query.page ? parseInt(req.query.page as string) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string) : 10,
        sortBy: req.query.sortBy as any || 'createdAt',
        sortOrder: req.query.sortOrder as 'asc' | 'desc' || 'desc'
      };

      const result = await this.userService.getUsers(filters, pagination);

      if (!result.success) {
        res.status(400).json({
          success: false,
          error: result.error
        });
        return;
      }

      res.json({
        success: true,
        data: result.data,
        message: 'Users retrieved successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  async getUserById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const result = await this.userService.getUserById(id);

      if (!result.success) {
        const statusCode = result.error === 'User not found' ? 404 : 400;
        res.status(statusCode).json({
          success: false,
          error: result.error
        });
        return;
      }

      res.json({
        success: true,
        data: result.data,
        message: 'User retrieved successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  async createUser(req: Request, res: Response): Promise<void> {
    try {
      const userData = req.body;

      const result = await this.userService.createUser(userData);

      if (!result.success) {
        const statusCode = result.error === 'Email already exists' ? 409 : 400;
        res.status(statusCode).json({
          success: false,
          error: result.error
        });
        return;
      }

      res.status(201).json({
        success: true,
        data: result.data,
        message: result.message
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  async updateUser(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userData = req.body;

      const result = await this.userService.updateUser(id, userData);

      if (!result.success) {
        const statusCode = result.error === 'User not found' ? 404 : 
                          result.error === 'Email already exists' ? 409 : 400;
        res.status(statusCode).json({
          success: false,
          error: result.error
        });
        return;
      }

      res.json({
        success: true,
        data: result.data,
        message: result.message
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  async deleteUser(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const result = await this.userService.deleteUser(id);

      if (!result.success) {
        const statusCode = result.error === 'User not found' ? 404 : 400;
        res.status(statusCode).json({
          success: false,
          error: result.error
        });
        return;
      }

      res.json({
        success: true,
        data: result.data,
        message: result.message
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  async getUserProfile(req: Request, res: Response): Promise<void> {
    try {
      // In a real implementation, this would get the user ID from JWT token
      // For now, we'll use a query parameter or header
      const userId = req.headers['x-user-id'] as string || req.query.userId as string;

      if (!userId) {
        res.status(401).json({
          success: false,
          error: 'User ID required'
        });
        return;
      }

      const result = await this.userService.getUserById(userId);

      if (!result.success) {
        const statusCode = result.error === 'User not found' ? 404 : 400;
        res.status(statusCode).json({
          success: false,
          error: result.error
        });
        return;
      }

      res.json({
        success: true,
        data: result.data,
        message: 'Profile retrieved successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  async updateUserProfile(req: Request, res: Response): Promise<void> {
    try {
      // In a real implementation, this would get the user ID from JWT token
      const userId = req.headers['x-user-id'] as string || req.query.userId as string;

      if (!userId) {
        res.status(401).json({
          success: false,
          error: 'User ID required'
        });
        return;
      }

      const userData = req.body;

      const result = await this.userService.updateUser(userId, userData);

      if (!result.success) {
        const statusCode = result.error === 'User not found' ? 404 : 
                          result.error === 'Email already exists' ? 409 : 400;
        res.status(statusCode).json({
          success: false,
          error: result.error
        });
        return;
      }

      res.json({
        success: true,
        data: result.data,
        message: 'Profile updated successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }

  async getUserCount(req: Request, res: Response): Promise<void> {
    try {
      const filters: UserFilters = {
        role: req.query.role as any,
        isActive: req.query.isActive ? req.query.isActive === 'true' : undefined,
        isEmailVerified: req.query.isEmailVerified ? req.query.isEmailVerified === 'true' : undefined,
        search: req.query.search as string
      };

      const result = await this.userService.getUserCount(filters);

      if (!result.success) {
        res.status(400).json({
          success: false,
          error: result.error
        });
        return;
      }

      res.json({
        success: true,
        data: { count: result.data },
        message: 'User count retrieved successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    }
  }
}
