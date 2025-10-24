"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueueService = void 0;
class QueueService {
    constructor(emailModel, providerService, config) {
        this.isProcessing = false;
        this.processingInterval = null;
        this.emailModel = emailModel;
        this.providerService = providerService;
        this.config = config;
    }
    startProcessing() {
        if (this.isProcessing) {
            console.log('Queue processing is already running');
            return;
        }
        this.isProcessing = true;
        console.log(`Starting queue processing with interval: ${this.config.processInterval}ms`);
        this.processingInterval = setInterval(async () => {
            try {
                await this.processQueue();
            }
            catch (error) {
                console.error('Queue processing error:', error);
            }
        }, this.config.processInterval);
    }
    stopProcessing() {
        if (this.processingInterval) {
            clearInterval(this.processingInterval);
            this.processingInterval = null;
        }
        this.isProcessing = false;
        console.log('Queue processing stopped');
    }
    async processQueue() {
        const result = {
            processed: 0,
            successful: 0,
            failed: 0,
            errors: []
        };
        try {
            const pendingEmails = await Promise.race([
                this.emailModel.getPendingEmails(this.config.batchSize),
                new Promise((_, reject) => setTimeout(() => reject(new Error('Database query timeout')), 10000))
            ]);
            if (pendingEmails.length === 0) {
                return result;
            }
            console.log(`Processing ${pendingEmails.length} emails from queue`);
            for (const email of pendingEmails) {
                try {
                    const emailResult = await this.processEmail(email);
                    result.processed++;
                    if (emailResult.success) {
                        result.successful++;
                    }
                    else {
                        result.failed++;
                        result.errors.push(`Email ${email.id}: ${emailResult.error}`);
                    }
                }
                catch (error) {
                    result.processed++;
                    result.failed++;
                    result.errors.push(`Email ${email.id}: ${error instanceof Error ? error.message : 'Unknown error'}`);
                }
            }
            console.log(`Queue processing completed: ${result.successful} successful, ${result.failed} failed`);
        }
        catch (error) {
            console.error('Queue processing failed:', error);
            result.errors.push(`Queue processing error: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
        return result;
    }
    async retryFailed() {
        const result = {
            processed: 0,
            successful: 0,
            failed: 0,
            errors: []
        };
        try {
            const failedEmails = await this.emailModel.getFailedEmails(this.config.batchSize);
            if (failedEmails.length === 0) {
                return result;
            }
            console.log(`Retrying ${failedEmails.length} failed emails`);
            for (const email of failedEmails) {
                try {
                    const processResult = await this.processEmail(email);
                    result.processed++;
                    if (processResult.success) {
                        result.successful++;
                    }
                    else {
                        result.failed++;
                        result.errors.push(`Email ${email.id}: ${processResult.error}`);
                    }
                }
                catch (error) {
                    result.processed++;
                    result.failed++;
                    result.errors.push(`Email ${email.id}: ${error}`);
                }
            }
            console.log(`Retry processing completed: ${result.successful} successful, ${result.failed} failed`);
        }
        catch (error) {
            console.error('Retry processing failed:', error);
            result.errors.push(`Retry processing error: ${error}`);
        }
        return result;
    }
    async processEmail(email) {
        try {
            await this.emailModel.updateQueueStatus(email.id, 'PROCESSING');
            const provider = this.providerService.getProvider(email.providerName);
            if (!provider) {
                throw new Error(`Provider ${email.providerName} not found`);
            }
            const emailData = {
                to: email.toEmail,
                toName: email.toName,
                from: email.fromEmail,
                fromName: email.fromName,
                subject: email.subject,
                htmlContent: email.htmlContent,
                textContent: email.textContent,
                metadata: email.metadata
            };
            const result = await provider.sendEmail(emailData);
            await this.emailModel.updateQueueStatus(email.id, result.success ? 'SENT' : 'FAILED', result.error);
            await this.emailModel.createLogEntry({
                queueId: email.id,
                providerName: email.providerName,
                messageId: result.messageId,
                toEmail: email.toEmail,
                subject: email.subject,
                status: result.success ? 'SENT' : 'FAILED',
                sentAt: result.success ? new Date() : undefined,
                errorMessage: result.error,
                metadata: result.metadata
            });
            return result;
        }
        catch (error) {
            await this.emailModel.updateQueueStatus(email.id, 'FAILED', error instanceof Error ? error.message : 'Unknown error');
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
                provider: email.providerName,
                timestamp: new Date()
            };
        }
    }
    async getQueueStats() {
        return this.emailModel.getQueueStats();
    }
    async cleanupOldRecords() {
        return this.emailModel.cleanupOldEntries(7);
    }
    async getPendingCount() {
        const stats = await this.getQueueStats();
        return stats.pending;
    }
    async getFailedCount() {
        const stats = await this.getQueueStats();
        return stats.failed;
    }
    async retryAllFailed() {
        return this.retryFailed();
    }
    async getQueueHealth() {
        const stats = await this.getQueueStats();
        return {
            isHealthy: stats.failed < stats.total * 0.1,
            pendingCount: stats.pending,
            failedCount: stats.failed,
            isProcessing: this.isProcessing
        };
    }
    updateConfig(config) {
        this.config = { ...this.config, ...config };
        if (config.processInterval && this.isProcessing) {
            this.stopProcessing();
            this.startProcessing();
        }
    }
    getConfig() {
        return { ...this.config };
    }
    isQueueProcessing() {
        return this.isProcessing;
    }
    pauseProcessing() {
        this.stopProcessing();
    }
    resumeProcessing() {
        this.startProcessing();
    }
    getProcessingStatus() {
        return {
            isProcessing: this.isProcessing,
            interval: this.config.processInterval,
            batchSize: this.config.batchSize,
            maxConcurrent: this.config.maxConcurrent
        };
    }
    async getQueueMetrics() {
        const stats = await this.getQueueStats();
        const successRate = stats.total > 0 ? (stats.sent / stats.total) * 100 : 0;
        return {
            totalEmails: stats.total,
            successRate,
            averageProcessingTime: 0,
            peakHour: 0,
            byHour: []
        };
    }
}
exports.QueueService = QueueService;
//# sourceMappingURL=queueService.js.map