"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserController = void 0;
class UserController {
    constructor(userService) {
        this.userService = userService;
    }
    async getUsers(req, res) {
        try {
            const filters = {
                role: req.query.role,
                isActive: req.query.isActive ? req.query.isActive === 'true' : undefined,
                isEmailVerified: req.query.isEmailVerified ? req.query.isEmailVerified === 'true' : undefined,
                search: req.query.search
            };
            const pagination = {
                page: req.query.page ? parseInt(req.query.page) : 1,
                limit: req.query.limit ? parseInt(req.query.limit) : 10,
                sortBy: req.query.sortBy || 'createdAt',
                sortOrder: req.query.sortOrder || 'desc'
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
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }
    async getUserById(req, res) {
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
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }
    async createUser(req, res) {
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
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }
    async updateUser(req, res) {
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
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }
    async deleteUser(req, res) {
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
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }
    async getUserProfile(req, res) {
        try {
            const userId = req.headers['x-user-id'] || req.query.userId;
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
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }
    async updateUserProfile(req, res) {
        try {
            const userId = req.headers['x-user-id'] || req.query.userId;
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
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }
    async getUserCount(req, res) {
        try {
            const filters = {
                role: req.query.role,
                isActive: req.query.isActive ? req.query.isActive === 'true' : undefined,
                isEmailVerified: req.query.isEmailVerified ? req.query.isEmailVerified === 'true' : undefined,
                search: req.query.search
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
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: 'Internal server error'
            });
        }
    }
}
exports.UserController = UserController;
//# sourceMappingURL=userController.js.map