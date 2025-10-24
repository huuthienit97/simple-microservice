import { User, UserRole } from '@prisma/client';
import { UserModel, CreateUserData, UpdateUserData, UserFilters, PaginationOptions, UserServiceResponse } from '../models/userModel';
import { CacheService } from '../utils/cache';
export declare class UserService {
    private userModel;
    private cache;
    constructor(userModel: UserModel, cache: CacheService);
    getUsers(filters?: UserFilters, pagination?: PaginationOptions): Promise<UserServiceResponse<{
        users: User[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>>;
    getUserById(id: string): Promise<UserServiceResponse<User>>;
    getUserByEmail(email: string): Promise<UserServiceResponse<User>>;
    createUser(data: CreateUserData): Promise<UserServiceResponse<User>>;
    updateUser(id: string, data: UpdateUserData): Promise<UserServiceResponse<User>>;
    deleteUser(id: string): Promise<UserServiceResponse<User>>;
    getUserCount(filters?: UserFilters): Promise<UserServiceResponse<number>>;
    validateUserRole(userId: string, requiredRole: UserRole): Promise<UserServiceResponse<boolean>>;
}
//# sourceMappingURL=userService.d.ts.map