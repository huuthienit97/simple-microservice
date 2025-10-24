"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailModel = void 0;
class EmailModel {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createQueueEntry(data) {
        return this.prisma.emailQueue.create({
            data: {
                toEmail: data.toEmail,
                toName: data.toName || null,
                fromEmail: data.fromEmail,
                fromName: data.fromName || null,
                subject: data.subject,
                htmlContent: data.htmlContent,
                textContent: data.textContent || null,
                templateId: data.templateId,
                templateData: data.templateData,
                providerName: data.providerName,
                priority: data.priority || 3,
                scheduledAt: data.scheduledAt,
                metadata: data.metadata,
                status: 'PENDING'
            }
        });
    }
    async getQueueEntry(id) {
        return this.prisma.emailQueue.findUnique({
            where: { id },
            include: {
                template: true,
                provider: true,
                emailLogs: true
            }
        });
    }
    async updateQueueStatus(id, status, errorMessage) {
        const updateData = {
            status,
            updatedAt: new Date()
        };
        if (status === 'SENT') {
            updateData.sentAt = new Date();
        }
        else if (status === 'FAILED') {
            updateData.failedAt = new Date();
            if (errorMessage) {
                updateData.errorMessage = errorMessage;
            }
        }
        return this.prisma.emailQueue.update({
            where: { id },
            data: updateData
        });
    }
    async incrementRetryCount(id) {
        return this.prisma.emailQueue.update({
            where: { id },
            data: {
                retryCount: {
                    increment: 1
                },
                updatedAt: new Date()
            }
        });
    }
    async getPendingEmails(limit = 10) {
        return this.prisma.emailQueue.findMany({
            where: {
                status: 'PENDING',
                scheduledAt: {
                    lte: new Date()
                }
            },
            orderBy: [
                { priority: 'asc' },
                { createdAt: 'asc' }
            ],
            take: limit,
            include: {
                template: true,
                provider: true
            }
        });
    }
    async getFailedEmails(limit = 10) {
        return this.prisma.emailQueue.findMany({
            where: {
                status: 'FAILED',
                retryCount: {
                    lt: this.prisma.emailQueue.fields.maxRetries
                }
            },
            orderBy: { failedAt: 'asc' },
            take: limit,
            include: {
                template: true,
                provider: true
            }
        });
    }
    async cancelEmail(id) {
        return this.prisma.emailQueue.update({
            where: { id },
            data: {
                status: 'CANCELLED',
                updatedAt: new Date()
            }
        });
    }
    async getQueueStats() {
        const [total, pending, processing, sent, failed, cancelled, byProvider, byPriority] = await Promise.all([
            this.prisma.emailQueue.count(),
            this.prisma.emailQueue.count({ where: { status: 'PENDING' } }),
            this.prisma.emailQueue.count({ where: { status: 'PROCESSING' } }),
            this.prisma.emailQueue.count({ where: { status: 'SENT' } }),
            this.prisma.emailQueue.count({ where: { status: 'FAILED' } }),
            this.prisma.emailQueue.count({ where: { status: 'CANCELLED' } }),
            this.prisma.emailQueue.groupBy({
                by: ['providerName'],
                _count: true
            }),
            this.prisma.emailQueue.groupBy({
                by: ['priority'],
                _count: true
            })
        ]);
        return {
            total,
            pending,
            processing,
            sent,
            failed,
            cancelled,
            byProvider: byProvider.reduce((acc, item) => {
                acc[item.providerName] = item._count;
                return acc;
            }, {}),
            byPriority: byPriority.reduce((acc, item) => {
                acc[item.priority] = item._count;
                return acc;
            }, {})
        };
    }
    async cleanupOldEntries(daysToKeep = 7) {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
        const result = await this.prisma.emailQueue.deleteMany({
            where: {
                status: 'SENT',
                sentAt: {
                    lt: cutoffDate
                }
            }
        });
        return result.count;
    }
    async createLogEntry(data) {
        return this.prisma.emailLog.create({
            data: {
                queueId: data.queueId,
                providerName: data.providerName,
                messageId: data.messageId || null,
                toEmail: data.toEmail,
                subject: data.subject,
                status: data.status,
                statusCode: data.statusCode || null,
                response: data.response,
                sentAt: data.sentAt,
                deliveredAt: data.deliveredAt,
                openedAt: data.openedAt,
                clickedAt: data.clickedAt,
                bouncedAt: data.bouncedAt,
                errorMessage: data.errorMessage,
                metadata: data.metadata
            }
        });
    }
    async getLogEntry(id) {
        return this.prisma.emailLog.findUnique({
            where: { id },
            include: {
                queue: true,
                provider: true,
                tracking: true
            }
        });
    }
    async updateLogStatus(id, status, metadata) {
        const updateData = {
            status,
            updatedAt: new Date()
        };
        if (status === 'DELIVERED' && !updateData.deliveredAt) {
            updateData.deliveredAt = new Date();
        }
        else if (status === 'OPENED' && !updateData.openedAt) {
            updateData.openedAt = new Date();
        }
        else if (status === 'CLICKED' && !updateData.clickedAt) {
            updateData.clickedAt = new Date();
        }
        else if (status === 'BOUNCED' && !updateData.bouncedAt) {
            updateData.bouncedAt = new Date();
        }
        if (metadata) {
            updateData.metadata = metadata;
        }
        return this.prisma.emailLog.update({
            where: { id },
            data: updateData
        });
    }
    async getLogsByQueueId(queueId) {
        return this.prisma.emailLog.findMany({
            where: { queueId },
            orderBy: { createdAt: 'desc' }
        });
    }
    async getLogsByProvider(providerName, limit = 100) {
        return this.prisma.emailLog.findMany({
            where: { providerName },
            orderBy: { createdAt: 'desc' },
            take: limit
        });
    }
    async getDeliveryStats(providerName, days = 30) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);
        const whereClause = {
            createdAt: {
                gte: startDate
            }
        };
        if (providerName) {
            whereClause.providerName = providerName;
        }
        const [total, sent, delivered, opened, clicked, bounced, failed] = await Promise.all([
            this.prisma.emailLog.count({ where: whereClause }),
            this.prisma.emailLog.count({ where: { ...whereClause, status: 'SENT' } }),
            this.prisma.emailLog.count({ where: { ...whereClause, status: 'DELIVERED' } }),
            this.prisma.emailLog.count({ where: { ...whereClause, status: 'OPENED' } }),
            this.prisma.emailLog.count({ where: { ...whereClause, status: 'CLICKED' } }),
            this.prisma.emailLog.count({ where: { ...whereClause, status: 'BOUNCED' } }),
            this.prisma.emailLog.count({ where: { ...whereClause, status: 'FAILED' } })
        ]);
        return {
            total,
            sent,
            delivered,
            opened,
            clicked,
            bounced,
            failed,
            deliveryRate: sent > 0 ? (delivered / sent) * 100 : 0,
            openRate: delivered > 0 ? (opened / delivered) * 100 : 0,
            clickRate: opened > 0 ? (clicked / opened) * 100 : 0
        };
    }
    async cleanupOldLogs(daysToKeep = 90) {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
        const result = await this.prisma.emailLog.deleteMany({
            where: {
                createdAt: {
                    lt: cutoffDate
                }
            }
        });
        return result.count;
    }
}
exports.EmailModel = EmailModel;
//# sourceMappingURL=emailModel.js.map