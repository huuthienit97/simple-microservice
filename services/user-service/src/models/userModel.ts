import { PrismaClient, User, UserRole } from '@prisma/client';

export interface CreateUserData {
  email: string;
  name: string;
  avatar?: string;
  phone?: string;
  role?: UserRole;
  isActive?: boolean;
  isEmailVerified?: boolean;
  emailVerifiedAt?: Date;
  preferences?: any;
  metadata?: any;
}

export interface UpdateUserData {
  email?: string;
  name?: string;
  avatar?: string;
  phone?: string;
  role?: UserRole;
  isActive?: boolean;
  isEmailVerified?: boolean;
  emailVerifiedAt?: Date;
  preferences?: any;
  metadata?: any;
}

export interface UserFilters {
  role?: UserRole;
  isActive?: boolean;
  isEmailVerified?: boolean;
  search?: string;
}

export interface PaginationOptions {
  page?: number;
  limit?: number;
  sortBy?: keyof User;
  sortOrder?: 'asc' | 'desc';
}

export interface UserServiceResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export class UserModel {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  async findById(id: string): Promise<User | null> {
    return await this.prisma.user.findUnique({
      where: { id }
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.prisma.user.findUnique({
      where: { email }
    });
  }

  async findMany(filters: UserFilters = {}, pagination: PaginationOptions = {}): Promise<{
    users: User[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const {
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = pagination;

    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};
    
    if (filters.role) {
      where.role = filters.role;
    }
    
    if (filters.isActive !== undefined) {
      where.isActive = filters.isActive;
    }
    
    if (filters.isEmailVerified !== undefined) {
      where.isEmailVerified = filters.isEmailVerified;
    }
    
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { email: { contains: filters.search, mode: 'insensitive' } }
      ];
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder }
      }),
      this.prisma.user.count({ where })
    ]);

    return {
      users,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  async create(data: CreateUserData): Promise<User> {
    return await this.prisma.user.create({
      data
    });
  }

  async update(id: string, data: UpdateUserData): Promise<User> {
    return await this.prisma.user.update({
      where: { id },
      data
    });
  }

  async delete(id: string): Promise<User> {
    // Soft delete by setting isActive to false
    return await this.prisma.user.update({
      where: { id },
      data: { isActive: false }
    });
  }

  async hardDelete(id: string): Promise<User> {
    return await this.prisma.user.delete({
      where: { id }
    });
  }

  async count(filters: UserFilters = {}): Promise<number> {
    const where: any = {};
    
    if (filters.role) {
      where.role = filters.role;
    }
    
    if (filters.isActive !== undefined) {
      where.isActive = filters.isActive;
    }
    
    if (filters.isEmailVerified !== undefined) {
      where.isEmailVerified = filters.isEmailVerified;
    }
    
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { email: { contains: filters.search, mode: 'insensitive' } }
      ];
    }

    return await this.prisma.user.count({ where });
  }

  async exists(id: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true }
    });
    return !!user;
  }

  async emailExists(email: string, excludeId?: string): Promise<boolean> {
    const where: any = { email };
    
    if (excludeId) {
      where.id = { not: excludeId };
    }

    const user = await this.prisma.user.findFirst({
      where,
      select: { id: true }
    });
    
    return !!user;
  }
}

// Create and export instance
const prisma = new PrismaClient();
export const userModel = new UserModel(prisma);
