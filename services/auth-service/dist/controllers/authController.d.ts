import { Request, Response } from 'express';
export declare class AuthController {
    login(req: Request, res: Response): Promise<void>;
    register(req: Request, res: Response): Promise<void>;
    refreshToken(req: Request, res: Response): Promise<void>;
    logout(req: Request, res: Response): Promise<void>;
    verifyToken(req: Request, res: Response): Promise<void>;
    getCurrentUser(req: Request, res: Response): Promise<void>;
    updateCurrentUser(req: Request, res: Response): Promise<void>;
    checkPermission(req: Request, res: Response): Promise<void>;
}
//# sourceMappingURL=authController.d.ts.map