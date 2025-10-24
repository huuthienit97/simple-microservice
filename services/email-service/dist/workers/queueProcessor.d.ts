import { QueueService } from '../services/queueService';
import { EmailModel } from '../models/emailModel';
import { ProviderService } from '../services/providerService';
import { PrismaClient } from '@prisma/client';
export interface QueueProcessorConfig {
    processInterval: number;
    maxRetries: number;
    retryDelay: number;
    batchSize: number;
    maxConcurrent: number;
    cleanupInterval: number;
    healthCheckInterval: number;
}
export declare class QueueProcessor {
    private queueService;
    private emailModel;
    private config;
    private isRunning;
    private cleanupInterval;
    private healthCheckInterval;
    private lastProcessed;
    private processingCount;
    constructor(queueService: QueueService, emailModel: EmailModel, config: QueueProcessorConfig);
    start(): void;
    stop(): void;
    private startCleanupProcess;
    private startHealthCheckProcess;
    getHealthStatus(): Promise<{
        isHealthy: boolean;
        isRunning: boolean;
        lastProcessed: Date | null;
        processingCount: number;
        queueStats: any;
        errors: string[];
    }>;
    getProcessorStats(): Promise<{
        isRunning: boolean;
        lastProcessed: Date | null;
        processingCount: number;
        queueStats: any;
        config: QueueProcessorConfig;
    }>;
    updateConfig(config: Partial<QueueProcessorConfig>): void;
    restart(): void;
    getStatus(): {
        isRunning: boolean;
        isProcessing: boolean;
        lastProcessed: Date | null;
        processingCount: number;
    };
    forceProcess(): Promise<any>;
    forceRetry(): Promise<any>;
    getMetrics(): Promise<{
        uptime: number;
        processingCount: number;
        lastProcessed: Date | null;
        queueMetrics: any;
    }>;
}
export declare function createQueueProcessor(prisma: PrismaClient, providerService: ProviderService, config: QueueProcessorConfig): QueueProcessor;
//# sourceMappingURL=queueProcessor.d.ts.map