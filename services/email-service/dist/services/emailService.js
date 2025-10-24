"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = void 0;
class EmailService {
    constructor(emailModel, templateService, providerService, rateLimitService) {
        this.emailModel = emailModel;
        this.templateService = templateService;
        this.providerService = providerService;
        this.rateLimitService = rateLimitService;
    }
    async sendEmail(options) {
        try {
            const canSend = await this.rateLimitService.checkRateLimit(options.to);
            if (!canSend) {
                throw new Error('Rate limit exceeded for this email address');
            }
            const provider = await this.providerService.getActiveProvider();
            if (!provider) {
                throw new Error('No active email provider available');
            }
            let emailData;
            if (options.templateName) {
                const rendered = await this.templateService.renderTemplate(options.templateName, options.templateData || {});
                emailData = {
                    to: options.to,
                    ...(options.toName && { toName: options.toName }),
                    from: options.from || provider.config['fromEmail'] || 'noreply@example.com',
                    ...(options.fromName && { fromName: options.fromName }),
                    subject: rendered.subject,
                    htmlContent: rendered.html,
                    textContent: rendered.text,
                    attachments: options.attachments,
                    metadata: options.metadata
                };
            }
            else {
                if (!options.htmlContent && !options.textContent) {
                    throw new Error('Either templateName or htmlContent/textContent must be provided');
                }
                emailData = {
                    to: options.to,
                    ...(options.toName && { toName: options.toName }),
                    from: options.from || provider.config['fromEmail'] || 'noreply@example.com',
                    ...(options.fromName && { fromName: options.fromName }),
                    subject: options.subject,
                    htmlContent: options.htmlContent || '',
                    textContent: options.textContent,
                    attachments: options.attachments,
                    metadata: options.metadata
                };
            }
            const queueEntry = await this.emailModel.createQueueEntry({
                toEmail: emailData.to,
                toName: emailData.toName || undefined,
                fromEmail: emailData.from,
                fromName: emailData.fromName || undefined,
                subject: emailData.subject,
                htmlContent: emailData.htmlContent,
                textContent: emailData.textContent,
                providerName: provider.name,
                priority: options.priority || 3,
                scheduledAt: options.scheduledAt,
                metadata: emailData.metadata
            });
            if (!options.scheduledAt) {
                const result = await this.providerService.sendWithProvider(provider.name, emailData);
                await this.emailModel.updateQueueStatus(queueEntry.id, result.success ? 'SENT' : 'FAILED', result.error);
                await this.emailModel.createLogEntry({
                    queueId: queueEntry.id,
                    providerName: provider.name,
                    messageId: result.messageId || undefined,
                    toEmail: emailData.to,
                    subject: emailData.subject,
                    status: result.success ? 'SENT' : 'FAILED',
                    sentAt: result.success ? new Date() : undefined,
                    errorMessage: result.error,
                    metadata: result.metadata
                });
                await this.rateLimitService.incrementCounter(options.to);
                return result;
            }
            return {
                success: true,
                messageId: queueEntry.id,
                provider: provider.name,
                timestamp: new Date(),
                metadata: { scheduled: true, scheduledAt: options.scheduledAt }
            };
        }
        catch (error) {
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
                provider: 'unknown',
                timestamp: new Date()
            };
        }
    }
    async sendBulkEmail(options) {
        const results = [];
        const batchSize = options.batchSize || 10;
        const delay = options.delayBetweenBatches || 1000;
        for (let i = 0; i < options.emails.length; i += batchSize) {
            const batch = options.emails.slice(i, i + batchSize);
            const batchPromises = batch.map(emailOptions => this.sendEmail(emailOptions));
            const batchResults = await Promise.all(batchPromises);
            results.push(...batchResults);
            if (i + batchSize < options.emails.length) {
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }
        return results;
    }
    async sendTemplateEmail(templateName, templateData, to, toName, options) {
        return this.sendEmail({
            ...options,
            to,
            ...(toName && { toName }),
            templateName,
            templateData,
            subject: options?.subject || 'Email from Microservice'
        });
    }
    async scheduleEmail(options, scheduledAt) {
        return this.sendEmail({
            ...options,
            scheduledAt
        });
    }
    async cancelEmail(queueId) {
        try {
            await this.emailModel.cancelEmail(queueId);
            return true;
        }
        catch (error) {
            console.error('Failed to cancel email:', error);
            return false;
        }
    }
    async retryFailedEmail(queueId) {
        try {
            const queueEntry = await this.emailModel.getQueueEntry(queueId);
            if (!queueEntry) {
                throw new Error('Email not found');
            }
            if (queueEntry.status !== 'FAILED') {
                throw new Error('Email is not in failed state');
            }
            if (queueEntry.retryCount >= queueEntry.maxRetries) {
                throw new Error('Maximum retry attempts exceeded');
            }
            await this.emailModel.incrementRetryCount(queueId);
            const provider = this.providerService.getProviderByName(queueEntry.providerName);
            if (!provider) {
                throw new Error('Provider not found');
            }
            const emailData = {
                to: queueEntry.toEmail,
                toName: queueEntry.toName || undefined,
                from: queueEntry.fromEmail,
                fromName: queueEntry.fromName || undefined,
                subject: queueEntry.subject,
                htmlContent: queueEntry.htmlContent,
                textContent: queueEntry.textContent || undefined,
                metadata: queueEntry.metadata || undefined
            };
            const result = await this.providerService.sendWithProvider(provider.name, emailData);
            await this.emailModel.updateQueueStatus(queueId, result.success ? 'SENT' : 'FAILED', result.error);
            await this.emailModel.createLogEntry({
                queueId,
                providerName: provider.name,
                messageId: result.messageId,
                toEmail: emailData.to,
                subject: emailData.subject,
                status: result.success ? 'SENT' : 'FAILED',
                sentAt: result.success ? new Date() : undefined,
                errorMessage: result.error,
                metadata: result.metadata
            });
            return result;
        }
        catch (error) {
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
                provider: 'unknown',
                timestamp: new Date()
            };
        }
    }
    async getEmailStatus(queueId) {
        try {
            const queueEntry = await this.emailModel.getQueueEntry(queueId);
            if (!queueEntry) {
                return null;
            }
            return {
                id: queueEntry.id,
                status: queueEntry.status,
                provider: queueEntry.providerName,
                sentAt: queueEntry.sentAt || undefined,
                deliveredAt: undefined,
                errorMessage: queueEntry.errorMessage || undefined,
                retryCount: queueEntry.retryCount,
                maxRetries: queueEntry.maxRetries
            };
        }
        catch (error) {
            console.error('Failed to get email status:', error);
            return null;
        }
    }
    async getDeliveryStats(providerName, days = 30) {
        return this.emailModel.getDeliveryStats(providerName, days);
    }
    async getQueueStats() {
        return this.emailModel.getQueueStats();
    }
    async cleanupOldRecords() {
        const [queueEntries, logEntries] = await Promise.all([
            this.emailModel.cleanupOldEntries(7),
            this.emailModel.cleanupOldLogs(90)
        ]);
        return { queueEntries, logEntries };
    }
}
exports.EmailService = EmailService;
//# sourceMappingURL=emailService.js.map