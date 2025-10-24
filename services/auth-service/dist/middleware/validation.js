"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.searchQuerySchema = exports.paginationQuerySchema = exports.resourceQuerySchema = exports.sessionIdSchema = exports.userIdSchema = exports.permissionIdSchema = exports.roleIdSchema = exports.idSchema = exports.validateParams = exports.validateQuery = exports.validate = exports.generatePasswordSchema = exports.passwordStrengthSchema = exports.checkPermissionSchema = exports.assignPermissionSchema = exports.assignRoleSchema = exports.updatePermissionSchema = exports.createPermissionSchema = exports.updateRoleSchema = exports.createRoleSchema = exports.resendVerificationSchema = exports.verifyEmailSchema = exports.resetPasswordSchema = exports.forgotPasswordSchema = exports.changePasswordSchema = exports.refreshTokenSchema = exports.registerSchema = exports.loginSchema = void 0;
const zod_1 = require("zod");
exports.loginSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email format'),
    password: zod_1.z.string().min(1, 'Password is required'),
});
exports.registerSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email format'),
    password: zod_1.z.string()
        .min(8, 'Password must be at least 8 characters')
        .max(128, 'Password must be no more than 128 characters')
        .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
        .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
        .regex(/\d/, 'Password must contain at least one number')
        .regex(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/, 'Password must contain at least one special character'),
});
exports.refreshTokenSchema = zod_1.z.object({
    refreshToken: zod_1.z.string().min(1, 'Refresh token is required'),
});
exports.changePasswordSchema = zod_1.z.object({
    currentPassword: zod_1.z.string().min(1, 'Current password is required'),
    newPassword: zod_1.z.string()
        .min(8, 'New password must be at least 8 characters')
        .max(128, 'New password must be no more than 128 characters')
        .regex(/[A-Z]/, 'New password must contain at least one uppercase letter')
        .regex(/[a-z]/, 'New password must contain at least one lowercase letter')
        .regex(/\d/, 'New password must contain at least one number')
        .regex(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/, 'New password must contain at least one special character'),
});
exports.forgotPasswordSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email format'),
});
exports.resetPasswordSchema = zod_1.z.object({
    token: zod_1.z.string().min(1, 'Reset token is required'),
    newPassword: zod_1.z.string()
        .min(8, 'New password must be at least 8 characters')
        .max(128, 'New password must be no more than 128 characters')
        .regex(/[A-Z]/, 'New password must contain at least one uppercase letter')
        .regex(/[a-z]/, 'New password must contain at least one lowercase letter')
        .regex(/\d/, 'New password must contain at least one number')
        .regex(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/, 'New password must contain at least one special character'),
});
exports.verifyEmailSchema = zod_1.z.object({
    token: zod_1.z.string().min(1, 'Verification token is required'),
});
exports.resendVerificationSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email format'),
});
exports.createRoleSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Role name is required').max(50, 'Role name must be no more than 50 characters'),
    description: zod_1.z.string().max(200, 'Description must be no more than 200 characters').optional(),
    isActive: zod_1.z.boolean().optional(),
});
exports.updateRoleSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Role name is required').max(50, 'Role name must be no more than 50 characters').optional(),
    description: zod_1.z.string().max(200, 'Description must be no more than 200 characters').optional(),
    isActive: zod_1.z.boolean().optional(),
});
exports.createPermissionSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Permission name is required').max(100, 'Permission name must be no more than 100 characters'),
    resource: zod_1.z.string().min(1, 'Resource is required').max(50, 'Resource must be no more than 50 characters'),
    action: zod_1.z.string().min(1, 'Action is required').max(50, 'Action must be no more than 50 characters'),
    description: zod_1.z.string().max(200, 'Description must be no more than 200 characters').optional(),
    isActive: zod_1.z.boolean().optional(),
});
exports.updatePermissionSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Permission name is required').max(100, 'Permission name must be no more than 100 characters').optional(),
    resource: zod_1.z.string().min(1, 'Resource is required').max(50, 'Resource must be no more than 50 characters').optional(),
    action: zod_1.z.string().min(1, 'Action is required').max(50, 'Action must be no more than 50 characters').optional(),
    description: zod_1.z.string().max(200, 'Description must be no more than 200 characters').optional(),
    isActive: zod_1.z.boolean().optional(),
});
exports.assignRoleSchema = zod_1.z.object({
    roleId: zod_1.z.string().min(1, 'Role ID is required'),
});
exports.assignPermissionSchema = zod_1.z.object({
    permissionId: zod_1.z.string().min(1, 'Permission ID is required'),
});
exports.checkPermissionSchema = zod_1.z.object({
    permission: zod_1.z.string().min(1, 'Permission is required'),
});
exports.passwordStrengthSchema = zod_1.z.object({
    password: zod_1.z.string().min(1, 'Password is required'),
});
exports.generatePasswordSchema = zod_1.z.object({
    length: zod_1.z.number().min(8, 'Password length must be at least 8').max(128, 'Password length must be no more than 128').optional(),
});
const validate = (schema) => {
    return (req, res, next) => {
        try {
            schema.parse(req.body);
            next();
        }
        catch (error) {
            if (error instanceof zod_1.z.ZodError) {
                const errors = error.errors.map(err => ({
                    field: err.path.join('.'),
                    message: err.message,
                }));
                res.status(400).json({
                    success: false,
                    message: 'Validation failed',
                    errors,
                });
                return;
            }
            res.status(500).json({
                success: false,
                message: 'Internal server error',
            });
        }
    };
};
exports.validate = validate;
const validateQuery = (schema) => {
    return (req, res, next) => {
        try {
            schema.parse(req.query);
            next();
        }
        catch (error) {
            if (error instanceof zod_1.z.ZodError) {
                const errors = error.errors.map(err => ({
                    field: err.path.join('.'),
                    message: err.message,
                }));
                res.status(400).json({
                    success: false,
                    message: 'Query validation failed',
                    errors,
                });
                return;
            }
            res.status(500).json({
                success: false,
                message: 'Internal server error',
            });
        }
    };
};
exports.validateQuery = validateQuery;
const validateParams = (schema) => {
    return (req, res, next) => {
        try {
            schema.parse(req.params);
            next();
        }
        catch (error) {
            if (error instanceof zod_1.z.ZodError) {
                const errors = error.errors.map(err => ({
                    field: err.path.join('.'),
                    message: err.message,
                }));
                res.status(400).json({
                    success: false,
                    message: 'Parameter validation failed',
                    errors,
                });
                return;
            }
            res.status(500).json({
                success: false,
                message: 'Internal server error',
            });
        }
    };
};
exports.validateParams = validateParams;
exports.idSchema = zod_1.z.object({
    id: zod_1.z.string().min(1, 'ID is required'),
});
exports.roleIdSchema = zod_1.z.object({
    id: zod_1.z.string().min(1, 'Role ID is required'),
});
exports.permissionIdSchema = zod_1.z.object({
    id: zod_1.z.string().min(1, 'Permission ID is required'),
});
exports.userIdSchema = zod_1.z.object({
    id: zod_1.z.string().min(1, 'User ID is required'),
});
exports.sessionIdSchema = zod_1.z.object({
    id: zod_1.z.string().min(1, 'Session ID is required'),
});
exports.resourceQuerySchema = zod_1.z.object({
    resource: zod_1.z.string().optional(),
});
exports.paginationQuerySchema = zod_1.z.object({
    page: zod_1.z.string().regex(/^\d+$/, 'Page must be a number').optional(),
    limit: zod_1.z.string().regex(/^\d+$/, 'Limit must be a number').optional(),
    sort: zod_1.z.string().optional(),
    order: zod_1.z.enum(['asc', 'desc']).optional(),
});
exports.searchQuerySchema = zod_1.z.object({
    q: zod_1.z.string().optional(),
    search: zod_1.z.string().optional(),
});
//# sourceMappingURL=validation.js.map