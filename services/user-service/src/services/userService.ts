import { User, UserRole } from '@prisma/client';
import { UserModel, CreateUserData, UpdateUserData, UserFilters, PaginationOptions, UserServiceResponse } from '../models/userModel';
import { CacheService } from '../utils/cache';

export class UserService {
  private userModel: UserModel;
  private cache: CacheService;

  constructor(userModel: UserModel, cache: CacheService) {
    this.userModel = userModel;
    this.cache = cache;
  }

  async getUsers(filters: UserFilters = {}, pagination: PaginationOptions = {}): Promise<UserServiceResponse<{
    users: User[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }>> {
    try {
      // Create cache key
      const cacheKey = `users:${JSON.stringify({ filters, pagination })}`;
      
      // Try to get from cache first
      const cached = this.cache.get(cacheKey);
      if (cached) {
        return {
          success: true,
          data: cached
        };
      }

      // Get from database
      const result = await this.userModel.findMany(filters, pagination);
      
      // Cache for 5 minutes
      this.cache.set(cacheKey, result, 300000);
      
      return {
        success: true,
        data: result
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  async getUserById(id: string): Promise<UserServiceResponse<User>> {
    try {
      // Validate ID format
      if (!id || typeof id !== 'string') {
        return {
          success: false,
          error: 'Invalid user ID'
        };
      }

      // Try cache first
      const cacheKey = `user:${id}`;
      const cached = this.cache.get(cacheKey);
      if (cached) {
        return {
          success: true,
          data: cached
        };
      }

      // Get from database
      const user = await this.userModel.findById(id);
      
      if (!user) {
        return {
          success: false,
          error: 'User not found'
        };
      }

      // Cache for 5 minutes
      this.cache.set(cacheKey, user, 300000);
      
      return {
        success: true,
        data: user
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  async getUserByEmail(email: string): Promise<UserServiceResponse<User>> {
    try {
      if (!email || typeof email !== 'string') {
        return {
          success: false,
          error: 'Invalid email address'
        };
      }

      const user = await this.userModel.findByEmail(email);
      
      if (!user) {
        return {
          success: false,
          error: 'User not found'
        };
      }

      return {
        success: true,
        data: user
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  async createUser(data: CreateUserData): Promise<UserServiceResponse<User>> {
    try {
      // Validate required fields
      if (!data.email || !data.name) {
        return {
          success: false,
          error: 'Email and name are required'
        };
      }

      // Check if email already exists
      const emailExists = await this.userModel.emailExists(data.email);
      if (emailExists) {
        return {
          success: false,
          error: 'Email already exists'
        };
      }

      // Create user
      const user = await this.userModel.create(data);
      
      // Clear related caches
      this.cache.deletePattern('users:*');
      
      return {
        success: true,
        data: user,
        message: 'User created successfully'
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  async updateUser(id: string, data: UpdateUserData): Promise<UserServiceResponse<User>> {
    try {
      if (!id || typeof id !== 'string') {
        return {
          success: false,
          error: 'Invalid user ID'
        };
      }

      // Check if user exists
      const userExists = await this.userModel.exists(id);
      if (!userExists) {
        return {
          success: false,
          error: 'User not found'
        };
      }

      // Check email uniqueness if email is being updated
      if (data.email) {
        const emailExists = await this.userModel.emailExists(data.email, id);
        if (emailExists) {
          return {
            success: false,
            error: 'Email already exists'
          };
        }
      }

      // Update user
      const user = await this.userModel.update(id, data);
      
      // Clear related caches
      this.cache.delete(`user:${id}`);
      this.cache.deletePattern('users:*');
      
      return {
        success: true,
        data: user,
        message: 'User updated successfully'
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  async deleteUser(id: string): Promise<UserServiceResponse<User>> {
    try {
      if (!id || typeof id !== 'string') {
        return {
          success: false,
          error: 'Invalid user ID'
        };
      }

      // Check if user exists
      const userExists = await this.userModel.exists(id);
      if (!userExists) {
        return {
          success: false,
          error: 'User not found'
        };
      }

      // Soft delete user
      const user = await this.userModel.delete(id);
      
      // Clear related caches
      this.cache.delete(`user:${id}`);
      this.cache.deletePattern('users:*');
      
      return {
        success: true,
        data: user,
        message: 'User deleted successfully'
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  async getUserCount(filters: UserFilters = {}): Promise<UserServiceResponse<number>> {
    try {
      const count = await this.userModel.count(filters);
      
      return {
        success: true,
        data: count
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  async validateUserRole(userId: string, requiredRole: UserRole): Promise<UserServiceResponse<boolean>> {
    try {
      const user = await this.userModel.findById(userId);
      
      if (!user) {
        return {
          success: false,
          error: 'User not found'
        };
      }

      // Define role hierarchy
      const roleHierarchy = {
        USER: 1,
        ADMIN: 2,
        SUPER_ADMIN: 3
      };

      const userRoleLevel = roleHierarchy[user.role];
      const requiredRoleLevel = roleHierarchy[requiredRole];

      const hasPermission = userRoleLevel >= requiredRoleLevel;

      return {
        success: true,
        data: hasPermission
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }
}

// Create and export instance
import { userModel } from '../models/userModel';
import { cacheService } from '../utils/cache';

export const userService = new UserService(userModel, cacheService);
