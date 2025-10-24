import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
export declare const createUserSchema: z.ZodObject<{
    email: z.ZodString;
    name: z.ZodString;
    avatar: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodString>;
    role: z.ZodOptional<z.ZodEnum<["USER", "ADMIN", "SUPER_ADMIN"]>>;
    isActive: z.ZodOptional<z.ZodBoolean>;
    isEmailVerified: z.ZodOptional<z.ZodBoolean>;
    emailVerifiedAt: z.ZodOptional<z.ZodString>;
    preferences: z.ZodOptional<z.ZodAny>;
    metadata: z.ZodOptional<z.ZodAny>;
}, "strip", z.ZodTypeAny, {
    name: string;
    email: string;
    avatar?: string | undefined;
    phone?: string | undefined;
    role?: "SUPER_ADMIN" | "ADMIN" | "USER" | undefined;
    isActive?: boolean | undefined;
    isEmailVerified?: boolean | undefined;
    emailVerifiedAt?: string | undefined;
    preferences?: any;
    metadata?: any;
}, {
    name: string;
    email: string;
    avatar?: string | undefined;
    phone?: string | undefined;
    role?: "SUPER_ADMIN" | "ADMIN" | "USER" | undefined;
    isActive?: boolean | undefined;
    isEmailVerified?: boolean | undefined;
    emailVerifiedAt?: string | undefined;
    preferences?: any;
    metadata?: any;
}>;
export declare const updateUserSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    avatar: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodString>;
    role: z.ZodOptional<z.ZodEnum<["USER", "ADMIN", "SUPER_ADMIN"]>>;
    isActive: z.ZodOptional<z.ZodBoolean>;
    isEmailVerified: z.ZodOptional<z.ZodBoolean>;
    emailVerifiedAt: z.ZodOptional<z.ZodString>;
    preferences: z.ZodOptional<z.ZodAny>;
    metadata: z.ZodOptional<z.ZodAny>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    avatar?: string | undefined;
    phone?: string | undefined;
    role?: "SUPER_ADMIN" | "ADMIN" | "USER" | undefined;
    isActive?: boolean | undefined;
    isEmailVerified?: boolean | undefined;
    emailVerifiedAt?: string | undefined;
    preferences?: any;
    metadata?: any;
}, {
    name?: string | undefined;
    avatar?: string | undefined;
    phone?: string | undefined;
    role?: "SUPER_ADMIN" | "ADMIN" | "USER" | undefined;
    isActive?: boolean | undefined;
    isEmailVerified?: boolean | undefined;
    emailVerifiedAt?: string | undefined;
    preferences?: any;
    metadata?: any;
}>;
export declare const userFiltersSchema: z.ZodObject<{
    role: z.ZodOptional<z.ZodEnum<["USER", "ADMIN", "SUPER_ADMIN"]>>;
    isActive: z.ZodOptional<z.ZodEffects<z.ZodString, boolean, string>>;
    isEmailVerified: z.ZodOptional<z.ZodEffects<z.ZodString, boolean, string>>;
    search: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    role?: "SUPER_ADMIN" | "ADMIN" | "USER" | undefined;
    isActive?: boolean | undefined;
    isEmailVerified?: boolean | undefined;
    search?: string | undefined;
}, {
    role?: "SUPER_ADMIN" | "ADMIN" | "USER" | undefined;
    isActive?: string | undefined;
    isEmailVerified?: string | undefined;
    search?: string | undefined;
}>;
export declare const paginationSchema: z.ZodObject<{
    page: z.ZodOptional<z.ZodEffects<z.ZodEffects<z.ZodString, number, string>, number, string>>;
    limit: z.ZodOptional<z.ZodEffects<z.ZodEffects<z.ZodString, number, string>, number, string>>;
    sortBy: z.ZodOptional<z.ZodString>;
    sortOrder: z.ZodOptional<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    page?: number | undefined;
    limit?: number | undefined;
    sortBy?: string | undefined;
    sortOrder?: "asc" | "desc" | undefined;
}, {
    page?: string | undefined;
    limit?: string | undefined;
    sortBy?: string | undefined;
    sortOrder?: "asc" | "desc" | undefined;
}>;
export declare const userIdSchema: z.ZodObject<{
    id: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
}, {
    id: string;
}>;
export declare function validateRequest(schema: z.ZodSchema): (req: Request, res: Response, next: NextFunction) => void;
export declare const validateCreateUser: (req: Request, res: Response, next: NextFunction) => void;
export declare const validateUpdateUser: (req: Request, res: Response, next: NextFunction) => void;
export declare const validateUserFilters: (req: Request, res: Response, next: NextFunction) => void;
export declare const validatePagination: (req: Request, res: Response, next: NextFunction) => void;
export declare const validateUserId: (req: Request, res: Response, next: NextFunction) => void;
export declare function isValidEmail(email: string): boolean;
export declare function isValidPhone(phone: string): boolean;
export declare function isValidRole(role: string): boolean;
export declare function isValidId(id: string): boolean;
//# sourceMappingURL=validation.d.ts.map