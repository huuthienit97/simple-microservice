"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
class UserService {
    constructor(userModel, cache) {
        this.userModel = userModel;
        this.cache = cache;
    }
    async getUsers(filters = {}, pagination = {}) {
        try {
            const cacheKey = `users:${JSON.stringify({ filters, pagination })}`;
            const cached = this.cache.get(cacheKey);
            if (cached) {
                return {
                    success: true,
                    data: cached
                };
            }
            const result = await this.userModel.findMany(filters, pagination);
            this.cache.set(cacheKey, result, 300000);
            return {
                success: true,
                data: result
            };
        }
        catch (error) {
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error occurred'
            };
        }
    }
    async getUserById(id) {
        try {
            if (!id || typeof id !== 'string') {
                return {
                    success: false,
                    error: 'Invalid user ID'
                };
            }
            const cacheKey = `user:${id}`;
            const cached = this.cache.get(cacheKey);
            if (cached) {
                return {
                    success: true,
                    data: cached
                };
            }
            const user = await this.userModel.findById(id);
            if (!user) {
                return {
                    success: false,
                    error: 'User not found'
                };
            }
            this.cache.set(cacheKey, user, 300000);
            return {
                success: true,
                data: user
            };
        }
        catch (error) {
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error occurred'
            };
        }
    }
    async getUserByEmail(email) {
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
        }
        catch (error) {
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error occurred'
            };
        }
    }
    async createUser(data) {
        try {
            if (!data.email || !data.name) {
                return {
                    success: false,
                    error: 'Email and name are required'
                };
            }
            const emailExists = await this.userModel.emailExists(data.email);
            if (emailExists) {
                return {
                    success: false,
                    error: 'Email already exists'
                };
            }
            const user = await this.userModel.create(data);
            this.cache.deletePattern('users:*');
            return {
                success: true,
                data: user,
                message: 'User created successfully'
            };
        }
        catch (error) {
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error occurred'
            };
        }
    }
    async updateUser(id, data) {
        try {
            if (!id || typeof id !== 'string') {
                return {
                    success: false,
                    error: 'Invalid user ID'
                };
            }
            const userExists = await this.userModel.exists(id);
            if (!userExists) {
                return {
                    success: false,
                    error: 'User not found'
                };
            }
            if (data.email) {
                const emailExists = await this.userModel.emailExists(data.email, id);
                if (emailExists) {
                    return {
                        success: false,
                        error: 'Email already exists'
                    };
                }
            }
            const user = await this.userModel.update(id, data);
            this.cache.delete(`user:${id}`);
            this.cache.deletePattern('users:*');
            return {
                success: true,
                data: user,
                message: 'User updated successfully'
            };
        }
        catch (error) {
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error occurred'
            };
        }
    }
    async deleteUser(id) {
        try {
            if (!id || typeof id !== 'string') {
                return {
                    success: false,
                    error: 'Invalid user ID'
                };
            }
            const userExists = await this.userModel.exists(id);
            if (!userExists) {
                return {
                    success: false,
                    error: 'User not found'
                };
            }
            const user = await this.userModel.delete(id);
            this.cache.delete(`user:${id}`);
            this.cache.deletePattern('users:*');
            return {
                success: true,
                data: user,
                message: 'User deleted successfully'
            };
        }
        catch (error) {
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error occurred'
            };
        }
    }
    async getUserCount(filters = {}) {
        try {
            const count = await this.userModel.count(filters);
            return {
                success: true,
                data: count
            };
        }
        catch (error) {
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error occurred'
            };
        }
    }
    async validateUserRole(userId, requiredRole) {
        try {
            const user = await this.userModel.findById(userId);
            if (!user) {
                return {
                    success: false,
                    error: 'User not found'
                };
            }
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
        }
        catch (error) {
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error occurred'
            };
        }
    }
}
exports.UserService = UserService;
//# sourceMappingURL=userService.js.map