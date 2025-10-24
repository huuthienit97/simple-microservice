import { Request, Response, NextFunction } from 'express';
declare global {
    namespace Express {
        interface Request {
            user?: {
                id: string;
                email: string;
                role?: string;
                permissions?: string[];
            };
        }
    }
}
export declare const authenticateToken: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const authenticateTokenOptional: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const requireAuth: (req: Request, res: Response, next: NextFunction) => void;
export declare const requireRole: (roles: string | string[]) => (req: Request, res: Response, next: NextFunction) => void;
export declare const requireAdmin: (req: Request, res: Response, next: NextFunction) => void;
export declare const requireSuperAdmin: (req: Request, res: Response, next: NextFunction) => void;
export declare const requirePermission: (permission: string) => (req: Request, res: Response, next: NextFunction) => void;
export declare const requireAnyPermission: (permissions: string[]) => (req: Request, res: Response, next: NextFunction) => void;
export declare const requireAllPermissions: (permissions: string[]) => (req: Request, res: Response, next: NextFunction) => void;
export declare const requireResourceAccess: (resource: string, action: string) => (req: Request, res: Response, next: NextFunction) => void;
export declare const requireOwnershipOrAdmin: (req: Request, res: Response, next: NextFunction) => void;
export declare const extractUserId: (req: Request, res: Response, next: NextFunction) => void;
//# sourceMappingURL=authMiddleware.d.ts.map