"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateUserId = exports.validatePagination = exports.validateUserFilters = exports.validateUpdateUser = exports.validateCreateUser = exports.userIdSchema = exports.paginationSchema = exports.userFiltersSchema = exports.updateUserSchema = exports.createUserSchema = void 0;
exports.validateRequest = validateRequest;
exports.isValidEmail = isValidEmail;
exports.isValidPhone = isValidPhone;
exports.isValidRole = isValidRole;
exports.isValidId = isValidId;
const zod_1 = require("zod");
exports.createUserSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email format'),
    name: zod_1.z.string().min(2, 'Name must be at least 2 characters').max(100, 'Name must be less than 100 characters'),
    avatar: zod_1.z.string().url('Invalid avatar URL').optional(),
    phone: zod_1.z.string().min(10, 'Phone must be at least 10 characters').max(20, 'Phone must be less than 20 characters').optional(),
    role: zod_1.z.enum(['USER', 'ADMIN', 'SUPER_ADMIN']).optional(),
    isActive: zod_1.z.boolean().optional(),
    isEmailVerified: zod_1.z.boolean().optional(),
    emailVerifiedAt: zod_1.z.string().datetime().optional(),
    preferences: zod_1.z.any().optional(),
    metadata: zod_1.z.any().optional()
});
exports.updateUserSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Name must be at least 2 characters').max(100, 'Name must be less than 100 characters').optional(),
    avatar: zod_1.z.string().url('Invalid avatar URL').optional(),
    phone: zod_1.z.string().min(10, 'Phone must be at least 10 characters').max(20, 'Phone must be less than 20 characters').optional(),
    role: zod_1.z.enum(['USER', 'ADMIN', 'SUPER_ADMIN']).optional(),
    isActive: zod_1.z.boolean().optional(),
    isEmailVerified: zod_1.z.boolean().optional(),
    emailVerifiedAt: zod_1.z.string().datetime().optional(),
    preferences: zod_1.z.any().optional(),
    metadata: zod_1.z.any().optional()
});
exports.userFiltersSchema = zod_1.z.object({
    role: zod_1.z.enum(['USER', 'ADMIN', 'SUPER_ADMIN']).optional(),
    isActive: zod_1.z.string().transform(val => val === 'true').optional(),
    isEmailVerified: zod_1.z.string().transform(val => val === 'true').optional(),
    search: zod_1.z.string().min(1, 'Search term must be at least 1 character').optional()
});
exports.paginationSchema = zod_1.z.object({
    page: zod_1.z.string().transform(val => parseInt(val)).refine(val => val > 0, 'Page must be greater than 0').optional(),
    limit: zod_1.z.string().transform(val => parseInt(val)).refine(val => val > 0 && val <= 100, 'Limit must be between 1 and 100').optional(),
    sortBy: zod_1.z.string().optional(),
    sortOrder: zod_1.z.enum(['asc', 'desc']).optional()
});
exports.userIdSchema = zod_1.z.object({
    id: zod_1.z.string().min(1, 'User ID is required')
});
function validateRequest(schema) {
    return (req, res, next) => {
        try {
            let dataToValidate;
            if (schema === exports.createUserSchema || schema === exports.updateUserSchema) {
                dataToValidate = req.body;
            }
            else if (schema === exports.userFiltersSchema || schema === exports.paginationSchema) {
                dataToValidate = req.query;
            }
            else if (schema === exports.userIdSchema) {
                dataToValidate = req.params;
            }
            else {
                dataToValidate = req.body;
            }
            const validatedData = schema.parse(dataToValidate);
            if (schema === exports.createUserSchema || schema === exports.updateUserSchema) {
                req.body = validatedData;
            }
            else if (schema === exports.userFiltersSchema || schema === exports.paginationSchema) {
                req.query = validatedData;
            }
            else if (schema === exports.userIdSchema) {
                req.params = validatedData;
            }
            next();
        }
        catch (error) {
            if (error instanceof zod_1.z.ZodError) {
                const errorMessages = error.errors.map(err => ({
                    field: err.path.join('.'),
                    message: err.message
                }));
                res.status(400).json({
                    success: false,
                    error: 'Validation failed',
                    details: errorMessages
                });
                return;
            }
            res.status(500).json({
                success: false,
                error: 'Validation error'
            });
        }
    };
}
exports.validateCreateUser = validateRequest(exports.createUserSchema);
exports.validateUpdateUser = validateRequest(exports.updateUserSchema);
exports.validateUserFilters = validateRequest(exports.userFiltersSchema);
exports.validatePagination = validateRequest(exports.paginationSchema);
exports.validateUserId = validateRequest(exports.userIdSchema);
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}
function isValidPhone(phone) {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(phone);
}
function isValidRole(role) {
    return ['USER', 'ADMIN', 'SUPER_ADMIN'].includes(role);
}
function isValidId(id) {
    return Boolean(id && typeof id === 'string' && id.length > 0);
}
//# sourceMappingURL=validation.js.map