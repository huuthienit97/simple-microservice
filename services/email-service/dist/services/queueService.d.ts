import { EmailModel } from '../models/emailModel';
import { ProviderService } from './providerService';
export interface QueueConfig {
    processInterval: number;
    maxRetries: number;
    retryDelay: number;
    batchSize: number;
    maxConcurrent: number;
}
export interface QueueStats {
    total: number;
    pending: number;
    processing: number;
    sent: number;
    failed: number;
    cancelled: number;
    byProvider: Record<string, number>;
    byPriority: Record<number, number>;
}
export interface ProcessingResult {
    processed: number;
    successful: number;
    failed: number;
    errors: string[];
}
export declare class QueueService {
    private emailModel;
    private providerService;
    private config;
    private isProcessing;
    private processingInterval;
    constructor(emailModel: EmailModel, providerService: ProviderService, config: QueueConfig);
    startProcessing(): void;
    stopProcessing(): void;
    processQueue(): Promise<ProcessingResult>;
    retryFailed(): Promise<ProcessingResult>;
    private processEmail;
    getQueueStats(): Promise<QueueStats>;
    cleanupOldRecords(): Promise<number>;
    getPendingCount(): Promise<number>;
    getFailedCount(): Promise<number>;
    retryAllFailed(): Promise<ProcessingResult>;
    getQueueHealth(): Promise<{
        isHealthy: boolean;
        pendingCount: number;
        failedCount: number;
        isProcessing: boolean;
        lastProcessed?: Date;
    }>;
    updateConfig(config: Partial<QueueConfig>): void;
    getConfig(): QueueConfig;
    isQueueProcessing(): boolean;
    pauseProcessing(): void;
    resumeProcessing(): void;
    getProcessingStatus(): {
        isProcessing: boolean;
        interval: number;
        batchSize: number;
        maxConcurrent: number;
    };
    getQueueMetrics(): Promise<{
        totalEmails: number;
        successRate: number;
        averageProcessingTime: number;
        peakHour: number;
        byHour: Array<{
            hour: number;
            count: number;
        }>;
    }>;
}
//# sourceMappingURL=queueService.d.ts.map