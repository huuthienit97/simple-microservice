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
export declare class UserModel {
    private prisma;
    constructor(prisma: PrismaClient);
    findById(id: string): Promise<User | null>;
    findByEmail(email: string): Promise<User | null>;
    findMany(filters?: UserFilters, pagination?: PaginationOptions): Promise<{
        users: User[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    create(data: CreateUserData): Promise<User>;
    update(id: string, data: UpdateUserData): Promise<User>;
    delete(id: string): Promise<User>;
    hardDelete(id: string): Promise<User>;
    count(filters?: UserFilters): Promise<number>;
    exists(id: string): Promise<boolean>;
    emailExists(email: string, excludeId?: string): Promise<boolean>;
}
//# sourceMappingURL=userModel.d.ts.map