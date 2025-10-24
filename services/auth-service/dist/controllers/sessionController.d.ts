import { Request, Response } from 'express';
export declare class SessionController {
    getSessions(req: Request, res: Response): Promise<void>;
    revokeSession(req: Request, res: Response): Promise<void>;
    revokeAllSessions(req: Request, res: Response): Promise<void>;
    getSessionStats(req: Request, res: Response): Promise<void>;
    cleanupSessions(req: Request, res: Response): Promise<void>;
}
//# sourceMappingURL=sessionController.d.ts.map