"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueueProcessor = void 0;
exports.createQueueProcessor = createQueueProcessor;
const queueService_1 = require("../services/queueService");
const emailModel_1 = require("../models/emailModel");
class QueueProcessor {
    constructor(queueService, emailModel, config) {
        this.isRunning = false;
        this.cleanupInterval = null;
        this.healthCheckInterval = null;
        this.lastProcessed = null;
        this.processingCount = 0;
        this.queueService = queueService;
        this.emailModel = emailModel;
        this.config = config;
    }
    start() {
        if (this.isRunning) {
            console.log('Queue processor is already running');
            return;
        }
        this.isRunning = true;
        console.log('🚀 Starting email queue processor...');
        this.queueService.startProcessing();
        this.startCleanupProcess();
        this.startHealthCheckProcess();
        console.log('✅ Email queue processor started successfully');
    }
    stop() {
        if (!this.isRunning) {
            console.log('Queue processor is not running');
            return;
        }
        this.isRunning = false;
        console.log('🛑 Stopping email queue processor...');
        this.queueService.stopProcessing();
        if (this.cleanupInterval) {
            clearInterval(this.cleanupInterval);
            this.cleanupInterval = null;
        }
        if (this.healthCheckInterval) {
            clearInterval(this.healthCheckInterval);
            this.healthCheckInterval = null;
        }
        console.log('✅ Email queue processor stopped');
    }
    startCleanupProcess() {
        this.cleanupInterval = setInterval(async () => {
            try {
                console.log('🧹 Running queue cleanup...');
                const [queueEntries, logEntries] = await Promise.all([
                    this.emailModel.cleanupOldEntries(7),
                    this.emailModel.cleanupOldLogs(90)
                ]);
                if (queueEntries > 0 || logEntries > 0) {
                    console.log(`🧹 Cleanup completed: ${queueEntries} queue entries, ${logEntries} log entries removed`);
                }
            }
            catch (error) {
                console.error('❌ Cleanup process failed:', error);
            }
        }, this.config.cleanupInterval);
    }
    startHealthCheckProcess() {
        this.healthCheckInterval = setInterval(async () => {
            try {
                const health = await this.getHealthStatus();
                if (!health.isHealthy) {
                    console.warn('⚠️  Queue processor health check failed:', health);
                }
            }
            catch (error) {
                console.error('❌ Health check failed:', error);
            }
        }, this.config.healthCheckInterval);
    }
    async getHealthStatus() {
        const errors = [];
        let isHealthy = true;
        try {
            if (!this.isRunning) {
                isHealthy = false;
                errors.push('Processor is not running');
            }
            const queueHealth = await this.queueService.getQueueHealth();
            if (!queueHealth.isHealthy) {
                isHealthy = false;
                errors.push('Queue service is not healthy');
            }
            const queueStats = await this.queueService.getQueueStats();
            if (queueStats.total > 0 && (queueStats.failed / queueStats.total) > 0.1) {
                isHealthy = false;
                errors.push('High failure rate detected');
            }
            if (queueStats.pending > 1000) {
                isHealthy = false;
                errors.push('Large queue backlog detected');
            }
            return {
                isHealthy,
                isRunning: this.isRunning,
                lastProcessed: this.lastProcessed,
                processingCount: this.processingCount,
                queueStats,
                errors
            };
        }
        catch (error) {
            return {
                isHealthy: false,
                isRunning: this.isRunning,
                lastProcessed: this.lastProcessed,
                processingCount: this.processingCount,
                queueStats: {},
                errors: [`Health check error: ${error}`]
            };
        }
    }
    async getProcessorStats() {
        const queueStats = await this.queueService.getQueueStats();
        return {
            isRunning: this.isRunning,
            lastProcessed: this.lastProcessed,
            processingCount: this.processingCount,
            queueStats,
            config: this.config
        };
    }
    updateConfig(config) {
        this.config = { ...this.config, ...config };
        this.queueService.updateConfig(config);
        console.log('📝 Queue processor configuration updated');
    }
    restart() {
        console.log('🔄 Restarting queue processor...');
        this.stop();
        setTimeout(() => {
            this.start();
        }, 1000);
    }
    getStatus() {
        return {
            isRunning: this.isRunning,
            isProcessing: this.queueService.isQueueProcessing(),
            lastProcessed: this.lastProcessed,
            processingCount: this.processingCount
        };
    }
    async forceProcess() {
        if (!this.isRunning) {
            throw new Error('Processor is not running');
        }
        console.log('⚡ Force processing queue...');
        const result = await this.queueService.processQueue();
        this.lastProcessed = new Date();
        this.processingCount++;
        return result;
    }
    async forceRetry() {
        if (!this.isRunning) {
            throw new Error('Processor is not running');
        }
        console.log('🔄 Force retrying failed emails...');
        const result = await this.queueService.retryFailed();
        this.lastProcessed = new Date();
        this.processingCount++;
        return result;
    }
    async getMetrics() {
        const queueMetrics = await this.queueService.getQueueMetrics();
        return {
            uptime: process.uptime(),
            processingCount: this.processingCount,
            lastProcessed: this.lastProcessed,
            queueMetrics
        };
    }
}
exports.QueueProcessor = QueueProcessor;
function createQueueProcessor(prisma, providerService, config) {
    const emailModel = new emailModel_1.EmailModel(prisma);
    const queueService = new queueService_1.QueueService(emailModel, providerService, config);
    return new QueueProcessor(queueService, emailModel, config);
}
//# sourceMappingURL=queueProcessor.js.map