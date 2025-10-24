import { EmailResult } from '../providers/EmailProvider';
import { EmailModel } from '../models/emailModel';
import { TemplateService } from './templateService';
import { ProviderService } from './providerService';
import { RateLimitService } from './rateLimitService';
export interface SendEmailOptions {
    to: string;
    toName?: string;
    from?: string;
    fromName?: string;
    subject: string;
    htmlContent?: string;
    textContent?: string;
    templateName?: string;
    templateData?: any;
    attachments?: any[];
    priority?: number;
    scheduledAt?: Date;
    metadata?: any;
}
export interface BulkEmailOptions {
    emails: SendEmailOptions[];
    batchSize?: number;
    delayBetweenBatches?: number;
}
export interface EmailStatus {
    id: string;
    status: string;
    provider: string;
    sentAt?: Date;
    deliveredAt?: Date;
    errorMessage?: string;
    retryCount: number;
    maxRetries: number;
}
export declare class EmailService {
    private emailModel;
    private templateService;
    private providerService;
    private rateLimitService;
    constructor(emailModel: EmailModel, templateService: TemplateService, providerService: ProviderService, rateLimitService: RateLimitService);
    sendEmail(options: SendEmailOptions): Promise<EmailResult>;
    sendBulkEmail(options: BulkEmailOptions): Promise<EmailResult[]>;
    sendTemplateEmail(templateName: string, templateData: any, to: string, toName?: string, options?: Partial<SendEmailOptions>): Promise<EmailResult>;
    scheduleEmail(options: SendEmailOptions, scheduledAt: Date): Promise<EmailResult>;
    cancelEmail(queueId: string): Promise<boolean>;
    retryFailedEmail(queueId: string): Promise<EmailResult>;
    getEmailStatus(queueId: string): Promise<EmailStatus | null>;
    getDeliveryStats(providerName?: string, days?: number): Promise<any>;
    getQueueStats(): Promise<any>;
    cleanupOldRecords(): Promise<{
        queueEntries: number;
        logEntries: number;
    }>;
}
//# sourceMappingURL=emailService.d.ts.map