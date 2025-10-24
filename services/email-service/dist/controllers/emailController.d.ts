import { Request, Response } from 'express';
import { EmailModel } from '../models/emailModel';
import { TemplateService } from '../services/templateService';
import { ProviderService } from '../services/providerService';
import { RateLimitService } from '../services/rateLimitService';
export declare class EmailController {
    private emailService;
    constructor(emailModel: EmailModel, templateService: TemplateService, providerService: ProviderService, rateLimitService: RateLimitService);
    sendEmail(req: Request, res: Response): Promise<void>;
    sendBulkEmail(req: Request, res: Response): Promise<void>;
    sendTemplateEmail(req: Request, res: Response): Promise<void>;
    scheduleEmail(req: Request, res: Response): Promise<void>;
    getEmailStatus(req: Request, res: Response): Promise<void>;
    cancelEmail(req: Request, res: Response): Promise<void>;
    retryEmail(req: Request, res: Response): Promise<void>;
    getDeliveryStats(req: Request, res: Response): Promise<void>;
    getQueueStats(_req: Request, res: Response): Promise<void>;
    cleanupOldRecords(_req: Request, res: Response): Promise<void>;
}
//# sourceMappingURL=emailController.d.ts.map