"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProviderModel = void 0;
class ProviderModel {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createProvider(data) {
        return this.prisma.emailProvider.create({
            data: {
                name: data.name,
                type: data.type,
                config: data.config,
                isActive: data.isActive || false,
                priority: data.priority || 0,
                maxEmailsPerHour: data.maxEmailsPerHour || 100,
                maxEmailsPerDay: data.maxEmailsPerDay || 1000
            }
        });
    }
    async getProviderById(id) {
        return this.prisma.emailProvider.findUnique({
            where: { id }
        });
    }
    async getProviderByName(name) {
        return this.prisma.emailProvider.findUnique({
            where: { name }
        });
    }
    async getActiveProvider() {
        return this.prisma.emailProvider.findFirst({
            where: { isActive: true },
            orderBy: { priority: 'asc' }
        });
    }
    async updateProvider(id, data) {
        return this.prisma.emailProvider.update({
            where: { id },
            data: {
                ...data,
                updatedAt: new Date()
            }
        });
    }
    async deleteProvider(id) {
        return this.prisma.emailProvider.delete({
            where: { id }
        });
    }
    async listProviders() {
        return this.prisma.emailProvider.findMany({
            orderBy: [
                { priority: 'asc' },
                { createdAt: 'asc' }
            ]
        });
    }
    async activateProvider(id) {
        await this.prisma.emailProvider.updateMany({
            data: { isActive: false }
        });
        return this.prisma.emailProvider.update({
            where: { id },
            data: {
                isActive: true,
                updatedAt: new Date()
            }
        });
    }
    async deactivateProvider(id) {
        return this.prisma.emailProvider.update({
            where: { id },
            data: {
                isActive: false,
                updatedAt: new Date()
            }
        });
    }
    async getProviderStats() {
        const [total, active, byType, usageStats] = await Promise.all([
            this.prisma.emailProvider.count(),
            this.prisma.emailProvider.count({ where: { isActive: true } }),
            this.prisma.emailProvider.groupBy({
                by: ['type'],
                _count: true
            }),
            this.getProviderUsageStats()
        ]);
        return {
            total,
            active,
            inactive: total - active,
            byType: byType.reduce((acc, item) => {
                acc[item.type] = item._count;
                return acc;
            }, {}),
            usageStats
        };
    }
    async getProviderUsageStats() {
        const providers = await this.prisma.emailProvider.findMany();
        const usageStats = [];
        for (const provider of providers) {
            const [emailsSent, emailsDelivered] = await Promise.all([
                this.prisma.emailLog.count({
                    where: { providerName: provider.name }
                }),
                this.prisma.emailLog.count({
                    where: {
                        providerName: provider.name,
                        status: 'DELIVERED'
                    }
                })
            ]);
            const successRate = emailsSent > 0 ? (emailsDelivered / emailsSent) * 100 : 0;
            usageStats.push({
                provider,
                emailsSent,
                successRate
            });
        }
        return usageStats.sort((a, b) => b.emailsSent - a.emailsSent);
    }
    async getProviderUsageByPeriod(providerName, startDate, endDate) {
        const [emailsSent, emailsDelivered, emailsFailed, deliveryTimes] = await Promise.all([
            this.prisma.emailLog.count({
                where: {
                    providerName,
                    createdAt: {
                        gte: startDate,
                        lte: endDate
                    }
                }
            }),
            this.prisma.emailLog.count({
                where: {
                    providerName,
                    status: 'DELIVERED',
                    createdAt: {
                        gte: startDate,
                        lte: endDate
                    }
                }
            }),
            this.prisma.emailLog.count({
                where: {
                    providerName,
                    status: 'FAILED',
                    createdAt: {
                        gte: startDate,
                        lte: endDate
                    }
                }
            }),
            this.prisma.emailLog.findMany({
                where: {
                    providerName,
                    status: 'DELIVERED',
                    sentAt: { not: null },
                    deliveredAt: { not: null },
                    createdAt: {
                        gte: startDate,
                        lte: endDate
                    }
                },
                select: {
                    sentAt: true,
                    deliveredAt: true
                }
            })
        ]);
        const successRate = emailsSent > 0 ? (emailsDelivered / emailsSent) * 100 : 0;
        const averageDeliveryTime = deliveryTimes.length > 0
            ? deliveryTimes.reduce((sum, log) => {
                const deliveryTime = log.deliveredAt.getTime() - log.sentAt.getTime();
                return sum + deliveryTime;
            }, 0) / deliveryTimes.length
            : 0;
        return {
            providerName,
            emailsSent,
            emailsDelivered,
            emailsFailed,
            successRate,
            averageDeliveryTime
        };
    }
    async updateProviderConfig(id, config) {
        return this.prisma.emailProvider.update({
            where: { id },
            data: {
                config,
                updatedAt: new Date()
            }
        });
    }
    async getProvidersByType(type) {
        return this.prisma.emailProvider.findMany({
            where: { type },
            orderBy: { priority: 'asc' }
        });
    }
    async getBackupProviders() {
        return this.prisma.emailProvider.findMany({
            where: { isActive: false },
            orderBy: { priority: 'asc' }
        });
    }
    async updateProviderPriority(id, priority) {
        return this.prisma.emailProvider.update({
            where: { id },
            data: {
                priority,
                updatedAt: new Date()
            }
        });
    }
    async getProviderRateLimits(providerName) {
        const provider = await this.getProviderByName(providerName);
        if (!provider) {
            throw new Error('Provider not found');
        }
        return {
            maxEmailsPerHour: provider.maxEmailsPerHour,
            maxEmailsPerDay: provider.maxEmailsPerDay
        };
    }
    async updateProviderRateLimits(id, maxEmailsPerHour, maxEmailsPerDay) {
        return this.prisma.emailProvider.update({
            where: { id },
            data: {
                maxEmailsPerHour,
                maxEmailsPerDay,
                updatedAt: new Date()
            }
        });
    }
    async isProviderNameUnique(name, excludeId) {
        const whereClause = { name };
        if (excludeId) {
            whereClause.id = { not: excludeId };
        }
        const count = await this.prisma.emailProvider.count({ where: whereClause });
        return count === 0;
    }
    async getProviderHealthStatus(providerName) {
        const recentLogs = await this.prisma.emailLog.findMany({
            where: {
                providerName,
                createdAt: {
                    gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
                }
            },
            orderBy: { createdAt: 'desc' },
            take: 100
        });
        if (recentLogs.length === 0) {
            return {
                isHealthy: true,
                errorRate: 0
            };
        }
        const failedLogs = recentLogs.filter(log => log.status === 'FAILED');
        const errorRate = (failedLogs.length / recentLogs.length) * 100;
        const lastActivity = recentLogs[0]?.createdAt;
        return {
            isHealthy: errorRate < 10,
            ...(lastActivity && { lastActivity }),
            errorRate
        };
    }
}
exports.ProviderModel = ProviderModel;
//# sourceMappingURL=providerModel.js.map