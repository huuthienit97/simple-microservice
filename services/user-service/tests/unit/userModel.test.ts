import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { PrismaClient } from '@prisma/client';
import { userModel } from '../../src/models/userModel';

// Mock Prisma
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    user: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    },
    $disconnect: jest.fn(),
  })),
}));

describe('UserModel', () => {
  let mockPrisma: any;

  beforeEach(() => {
    mockPrisma = {
      user: {
        create: jest.fn(),
        findUnique: jest.fn(),
        findMany: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      },
    };
    // Mock the prisma property
    Object.defineProperty(userModel, 'prisma', {
      value: mockPrisma,
      writable: true,
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new user successfully', async () => {
      const userData = {
        email: 'test@example.com',
        name: 'Test User',
        role: 'USER' as const,
      };

      const expectedUser = {
        id: '1',
        ...userData,
        avatar: null,
        phone: null,
        isActive: true,
        isEmailVerified: false,
        emailVerifiedAt: null,
        preferences: {},
        metadata: {},
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrisma.user.create.mockResolvedValue(expectedUser);

      const result = await userModel.create(userData);

      expect(mockPrisma.user.create).toHaveBeenCalledWith({
        data: userData,
      });
      expect(result).toEqual(expectedUser);
    });

    it('should throw error when user creation fails', async () => {
      const userData = {
        email: 'test@example.com',
        name: 'Test User',
        role: 'USER' as const,
      };

      mockPrisma.user.create.mockRejectedValue(new Error('Database error'));

      await expect(userModel.create(userData)).rejects.toThrow('Database error');
    });
  });

  describe('findById', () => {
    it('should return user when found', async () => {
      const userId = '1';
      const expectedUser = {
        id: userId,
        email: 'test@example.com',
        name: 'Test User',
        role: 'USER',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrisma.user.findUnique.mockResolvedValue(expectedUser);

      const result = await userModel.findById(userId);

      expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
        where: { id: userId },
      });
      expect(result).toEqual(expectedUser);
    });

    it('should return null when user not found', async () => {
      const userId = '999';
      mockPrisma.user.findUnique.mockResolvedValue(null);

      const result = await userModel.findById(userId);

      expect(result).toBeNull();
    });
  });

  describe('findMany', () => {
    it('should return users with pagination', async () => {
      const filters = { role: 'USER' as const };
      const pagination = { page: 1, limit: 10 };

      const expectedUsers = [
        {
          id: '1',
          email: 'user1@example.com',
          name: 'User 1',
          role: 'USER',
        },
        {
          id: '2',
          email: 'user2@example.com',
          name: 'User 2',
          role: 'USER',
        },
      ];

      mockPrisma.user.findMany.mockResolvedValue(expectedUsers);
      mockPrisma.user.count.mockResolvedValue(2);

      const result = await userModel.findMany(filters, pagination);

      expect(mockPrisma.user.findMany).toHaveBeenCalledWith({
        where: filters,
        skip: 0,
        take: 10,
        orderBy: { createdAt: 'desc' },
      });
      expect(mockPrisma.user.count).toHaveBeenCalledWith({
        where: filters,
      });
      expect(result).toEqual({
        users: expectedUsers,
        total: 2,
        page: 1,
        limit: 10,
        totalPages: 1,
      });
    });
  });

  describe('updateUser', () => {
    it('should update user successfully', async () => {
      const userId = '1';
      const updateData = { name: 'Updated Name' };
      const expectedUser = {
        id: userId,
        email: 'test@example.com',
        name: 'Updated Name',
        role: 'USER',
        updatedAt: new Date(),
      };

      mockPrisma.user.update.mockResolvedValue(expectedUser);

      const result = await userModel.update(userId, updateData);

      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        where: { id: userId },
        data: updateData,
      });
      expect(result).toEqual(expectedUser);
    });

    it('should throw error when user not found', async () => {
      const userId = '999';
      const updateData = { name: 'Updated Name' };

      mockPrisma.user.update.mockRejectedValue(new Error('User not found'));

      await expect(userModel.update(userId, updateData)).rejects.toThrow('User not found');
    });
  });

  describe('delete', () => {
    it('should delete user successfully', async () => {
      const userId = '1';
      const expectedUser = {
        id: userId,
        email: 'test@example.com',
        name: 'Test User',
      };

      mockPrisma.user.update.mockResolvedValue(expectedUser);

      const result = await userModel.delete(userId);

      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        where: { id: userId },
        data: { isActive: false },
      });
      expect(result).toEqual(expectedUser);
    });

    it('should throw error when user not found', async () => {
      const userId = '999';

      mockPrisma.user.update.mockRejectedValue(new Error('User not found'));

      await expect(userModel.delete(userId)).rejects.toThrow('User not found');
    });
  });
});
