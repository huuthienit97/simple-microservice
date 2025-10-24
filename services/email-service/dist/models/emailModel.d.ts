import { PrismaClient, EmailQueue, EmailLog, EmailStatus } from '@prisma/client';
export interface EmailQueueData {
    toEmail: string;
    toName?: string;
    fromEmail: string;
    fromName?: string;
    subject: string;
    htmlContent: string;
    textContent?: string;
    templateId?: string;
    templateData?: any;
    providerName: string;
    priority?: number;
    scheduledAt?: Date;
    metadata?: any;
}
export interface EmailLogData {
    queueId: string;
    providerName: string;
    messageId?: string;
    toEmail: string;
    subject: string;
    status: EmailStatus;
    statusCode?: number;
    response?: any;
    sentAt?: Date;
    deliveredAt?: Date;
    openedAt?: Date;
    clickedAt?: Date;
    bouncedAt?: Date;
    errorMessage?: string;
    metadata?: any;
}
export interface EmailQueueFilters {
    status?: EmailStatus;
    providerName?: string;
    priority?: number;
    scheduledAt?: {
        gte?: Date;
        lte?: Date;
    };
    createdAt?: {
        gte?: Date;
        lte?: Date;
    };
}
export interface EmailQueueStats {
    total: number;
    pending: number;
    processing: number;
    sent: number;
    failed: number;
    cancelled: number;
    byProvider: Record<string, number>;
    byPriority: Record<number, number>;
}
export declare class EmailModel {
    private prisma;
    constructor(prisma: PrismaClient);
    createQueueEntry(data: EmailQueueData): Promise<EmailQueue>;
    getQueueEntry(id: string): Promise<EmailQueue | null>;
    updateQueueStatus(id: string, status: EmailStatus, errorMessage?: string): Promise<EmailQueue>;
    incrementRetryCount(id: string): Promise<EmailQueue>;
    getPendingEmails(limit?: number): Promise<EmailQueue[]>;
    getFailedEmails(limit?: number): Promise<EmailQueue[]>;
    cancelEmail(id: string): Promise<EmailQueue>;
    getQueueStats(): Promise<EmailQueueStats>;
    cleanupOldEntries(daysToKeep?: number): Promise<number>;
    createLogEntry(data: EmailLogData): Promise<EmailLog>;
    getLogEntry(id: string): Promise<EmailLog | null>;
    updateLogStatus(id: string, status: EmailStatus, metadata?: any): Promise<EmailLog>;
    getLogsByQueueId(queueId: string): Promise<EmailLog[]>;
    getLogsByProvider(providerName: string, limit?: number): Promise<EmailLog[]>;
    getDeliveryStats(providerName?: string, days?: number): Promise<{
        total: number;
        sent: number;
        delivered: number;
        opened: number;
        clicked: number;
        bounced: number;
        failed: number;
        deliveryRate: number;
        openRate: number;
        clickRate: number;
    }>;
    cleanupOldLogs(daysToKeep?: number): Promise<number>;
}
//# sourceMappingURL=emailModel.d.ts.map