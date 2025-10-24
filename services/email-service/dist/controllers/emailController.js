"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailController = void 0;
const emailService_1 = require("../services/emailService");
class EmailController {
    constructor(emailModel, templateService, providerService, rateLimitService) {
        this.emailService = new emailService_1.EmailService(emailModel, templateService, providerService, rateLimitService);
    }
    async sendEmail(req, res) {
        try {
            const { to, toName, from, fromName, subject, htmlContent, textContent, templateName, templateData, attachments, priority, scheduledAt, metadata } = req.body;
            if (!to || !subject) {
                res.status(400).json({
                    success: false,
                    error: 'Missing required fields: to, subject'
                });
                return;
            }
            if (!htmlContent && !textContent && !templateName) {
                res.status(400).json({
                    success: false,
                    error: 'Either htmlContent, textContent, or templateName must be provided'
                });
                return;
            }
            const result = await this.emailService.sendEmail({
                to,
                toName,
                from,
                fromName,
                subject,
                htmlContent,
                textContent,
                templateName,
                templateData,
                attachments,
                priority,
                ...(scheduledAt && { scheduledAt: new Date(scheduledAt) }),
                metadata
            });
            if (result.success) {
                res.status(200).json({
                    success: true,
                    messageId: result.messageId,
                    provider: result.provider,
                    timestamp: result.timestamp,
                    metadata: result.metadata
                });
            }
            else {
                res.status(500).json({
                    success: false,
                    error: result.error,
                    provider: result.provider,
                    timestamp: result.timestamp
                });
            }
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async sendBulkEmail(req, res) {
        try {
            const { emails, batchSize, delayBetweenBatches } = req.body;
            if (!emails || !Array.isArray(emails) || emails.length === 0) {
                res.status(400).json({
                    success: false,
                    error: 'emails array is required and must not be empty'
                });
                return;
            }
            const result = await this.emailService.sendBulkEmail({
                emails,
                batchSize,
                delayBetweenBatches
            });
            const successful = result.filter(r => r.success).length;
            const failed = result.filter(r => !r.success).length;
            res.status(200).json({
                success: true,
                total: result.length,
                successful,
                failed,
                results: result
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async sendTemplateEmail(req, res) {
        try {
            const { templateName, templateData, to, toName, ...options } = req.body;
            if (!templateName || !to) {
                res.status(400).json({
                    success: false,
                    error: 'templateName and to are required'
                });
                return;
            }
            const result = await this.emailService.sendTemplateEmail(templateName, templateData || {}, to, toName, options);
            if (result.success) {
                res.status(200).json({
                    success: true,
                    messageId: result.messageId,
                    provider: result.provider,
                    timestamp: result.timestamp,
                    metadata: result.metadata
                });
            }
            else {
                res.status(500).json({
                    success: false,
                    error: result.error,
                    provider: result.provider,
                    timestamp: result.timestamp
                });
            }
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async scheduleEmail(req, res) {
        try {
            const { emailData, scheduledAt } = req.body;
            if (!emailData || !scheduledAt) {
                res.status(400).json({
                    success: false,
                    error: 'emailData and scheduledAt are required'
                });
                return;
            }
            const scheduledDate = new Date(scheduledAt);
            if (isNaN(scheduledDate.getTime())) {
                res.status(400).json({
                    success: false,
                    error: 'Invalid scheduledAt date format'
                });
                return;
            }
            if (scheduledDate <= new Date()) {
                res.status(400).json({
                    success: false,
                    error: 'scheduledAt must be in the future'
                });
                return;
            }
            const result = await this.emailService.scheduleEmail(emailData, scheduledDate);
            if (result.success) {
                res.status(200).json({
                    success: true,
                    messageId: result.messageId,
                    provider: result.provider,
                    timestamp: result.timestamp,
                    scheduledAt: scheduledDate,
                    metadata: result.metadata
                });
            }
            else {
                res.status(500).json({
                    success: false,
                    error: result.error,
                    provider: result.provider,
                    timestamp: result.timestamp
                });
            }
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async getEmailStatus(req, res) {
        try {
            const { id } = req.params;
            if (!id) {
                res.status(400).json({
                    success: false,
                    error: 'Email ID is required'
                });
                return;
            }
            const status = await this.emailService.getEmailStatus(id);
            if (!status) {
                res.status(404).json({
                    success: false,
                    error: 'Email not found'
                });
                return;
            }
            res.status(200).json({
                success: true,
                status
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async cancelEmail(req, res) {
        try {
            const { id } = req.params;
            if (!id) {
                res.status(400).json({
                    success: false,
                    error: 'Email ID is required'
                });
                return;
            }
            const success = await this.emailService.cancelEmail(id);
            if (success) {
                res.status(200).json({
                    success: true,
                    message: 'Email cancelled successfully'
                });
            }
            else {
                res.status(500).json({
                    success: false,
                    error: 'Failed to cancel email'
                });
            }
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async retryEmail(req, res) {
        try {
            const { id } = req.params;
            if (!id) {
                res.status(400).json({
                    success: false,
                    error: 'Email ID is required'
                });
                return;
            }
            const result = await this.emailService.retryFailedEmail(id);
            if (result.success) {
                res.status(200).json({
                    success: true,
                    messageId: result.messageId,
                    provider: result.provider,
                    timestamp: result.timestamp,
                    metadata: result.metadata
                });
            }
            else {
                res.status(500).json({
                    success: false,
                    error: result.error,
                    provider: result.provider,
                    timestamp: result.timestamp
                });
            }
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async getDeliveryStats(req, res) {
        try {
            const { provider, days } = req.query;
            const daysNumber = days ? parseInt(days) : 30;
            const stats = await this.emailService.getDeliveryStats(provider, daysNumber);
            res.status(200).json({
                success: true,
                stats
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async getQueueStats(_req, res) {
        try {
            const stats = await this.emailService.getQueueStats();
            res.status(200).json({
                success: true,
                stats
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async cleanupOldRecords(_req, res) {
        try {
            const result = await this.emailService.cleanupOldRecords();
            res.status(200).json({
                success: true,
                message: 'Cleanup completed',
                result
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
}
exports.EmailController = EmailController;
//# sourceMappingURL=emailController.js.map