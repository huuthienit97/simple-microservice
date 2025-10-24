import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { UserService } from '../../src/services/userService';
import { UserModel } from '../../src/models/userModel';
import { CacheService } from '../../src/utils/cache';

// Mock dependencies
jest.mock('../../src/models/userModel');
jest.mock('../../src/utils/cache');

describe('UserService', () => {
  let userService: UserService;
  let mockUserModel: any;
  let mockCache: any;

  beforeEach(() => {
    mockUserModel = {
      findMany: jest.fn(),
      findById: jest.fn(),
      findByEmail: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
      exists: jest.fn(),
      emailExists: jest.fn(),
    };

    mockCache = {
      get: jest.fn(),
      set: jest.fn(),
      delete: jest.fn(),
      deletePattern: jest.fn(),
    };

    userService = new UserService(mockUserModel, mockCache);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createUser', () => {
    it('should create user successfully', async () => {
      const userData = {
        email: 'test@example.com',
        name: 'Test User',
        role: 'USER' as const,
      };

      const expectedUser = {
        id: '1',
        ...userData,
        isActive: true,
        isEmailVerified: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockUserModel.emailExists.mockResolvedValue(false);
      mockUserModel.create.mockResolvedValue(expectedUser);

      const result = await userService.createUser(userData);

      expect(mockUserModel.emailExists).toHaveBeenCalledWith(userData.email);
      expect(mockUserModel.create).toHaveBeenCalledWith(userData);
      expect(mockCache.deletePattern).toHaveBeenCalledWith('users:*');
      expect(result.success).toBe(true);
      expect(result.data).toEqual(expectedUser);
    });

    it('should handle user creation error', async () => {
      const userData = {
        email: 'test@example.com',
        name: 'Test User',
        role: 'USER' as const,
      };

      mockUserModel.emailExists.mockResolvedValue(true);

      const result = await userService.createUser(userData);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Email already exists');
    });
  });

  describe('getUserById', () => {
    it('should return user from cache if available', async () => {
      const userId = '1';
      const cachedUser = {
        id: userId,
        email: 'test@example.com',
        name: 'Test User',
      };

      mockCache.get.mockReturnValue(cachedUser);

      const result = await userService.getUserById(userId);

      expect(mockCache.get).toHaveBeenCalledWith(`user:${userId}`);
      expect(mockUserModel.findById).not.toHaveBeenCalled();
      expect(result.success).toBe(true);
      expect(result.data).toEqual(cachedUser);
    });

    it('should fetch from database and cache when not in cache', async () => {
      const userId = '1';
      const dbUser = {
        id: userId,
        email: 'test@example.com',
        name: 'Test User',
      };

      mockCache.get.mockReturnValue(null);
      mockUserModel.findById.mockResolvedValue(dbUser);

      const result = await userService.getUserById(userId);

      expect(mockCache.get).toHaveBeenCalledWith(`user:${userId}`);
      expect(mockUserModel.findById).toHaveBeenCalledWith(userId);
      expect(mockCache.set).toHaveBeenCalledWith(`user:${userId}`, dbUser, 300000);
      expect(result.success).toBe(true);
      expect(result.data).toEqual(dbUser);
    });

    it('should return error when user not found', async () => {
      const userId = '999';

      mockCache.get.mockReturnValue(null);
      mockUserModel.findById.mockResolvedValue(null);

      const result = await userService.getUserById(userId);

      expect(result.success).toBe(false);
      expect(result.error).toBe('User not found');
    });
  });

  describe('getUsers', () => {
    it('should return users with pagination', async () => {
      const filters = { role: 'USER' as const };
      const pagination = { page: 1, limit: 10 };

      const expectedResult = {
        users: [
          { id: '1', email: 'user1@example.com', name: 'User 1' },
          { id: '2', email: 'user2@example.com', name: 'User 2' },
        ],
        total: 2,
        page: 1,
        limit: 10,
        totalPages: 1,
      };

      mockUserModel.findMany.mockResolvedValue(expectedResult);

      const result = await userService.getUsers(filters, pagination);

      expect(mockUserModel.findMany).toHaveBeenCalledWith(filters, pagination);
      expect(result.success).toBe(true);
      expect(result.data).toEqual(expectedResult);
    });
  });

  describe('updateUser', () => {
    it('should update user and clear cache', async () => {
      const userId = '1';
      const updateData = { name: 'Updated Name' };
      const updatedUser = {
        id: userId,
        email: 'test@example.com',
        name: 'Updated Name',
      };

      mockUserModel.exists.mockResolvedValue(true);
      mockUserModel.update.mockResolvedValue(updatedUser);

      const result = await userService.updateUser(userId, updateData);

      expect(mockUserModel.exists).toHaveBeenCalledWith(userId);
      expect(mockUserModel.update).toHaveBeenCalledWith(userId, updateData);
      expect(mockCache.delete).toHaveBeenCalledWith(`user:${userId}`);
      expect(mockCache.deletePattern).toHaveBeenCalledWith('users:*');
      expect(result.success).toBe(true);
      expect(result.data).toEqual(updatedUser);
    });

    it('should handle update error', async () => {
      const userId = '999';
      const updateData = { name: 'Updated Name' };

      mockUserModel.exists.mockResolvedValue(false);

      const result = await userService.updateUser(userId, updateData);

      expect(result.success).toBe(false);
      expect(result.error).toBe('User not found');
    });
  });

  describe('deleteUser', () => {
    it('should delete user and clear cache', async () => {
      const userId = '1';
      const deletedUser = {
        id: userId,
        email: 'test@example.com',
        name: 'Test User',
      };

      mockUserModel.exists.mockResolvedValue(true);
      mockUserModel.delete.mockResolvedValue(deletedUser);

      const result = await userService.deleteUser(userId);

      expect(mockUserModel.exists).toHaveBeenCalledWith(userId);
      expect(mockUserModel.delete).toHaveBeenCalledWith(userId);
      expect(mockCache.delete).toHaveBeenCalledWith(`user:${userId}`);
      expect(mockCache.deletePattern).toHaveBeenCalledWith('users:*');
      expect(result.success).toBe(true);
      expect(result.data).toEqual(deletedUser);
    });
  });

});
