import { Request, Response } from 'express';
export declare class PasswordController {
    changePassword(req: Request, res: Response): Promise<void>;
    forgotPassword(req: Request, res: Response): Promise<void>;
    resetPassword(req: Request, res: Response): Promise<void>;
    verifyEmail(req: Request, res: Response): Promise<void>;
    resendVerification(req: Request, res: Response): Promise<void>;
    checkPasswordStrength(req: Request, res: Response): Promise<void>;
    generatePassword(req: Request, res: Response): Promise<void>;
}
//# sourceMappingURL=passwordController.d.ts.map