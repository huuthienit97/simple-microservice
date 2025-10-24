/**
 * Provider Model for Database Operations
 */

import { PrismaClient, EmailProvider, EmailProviderType, Prisma } from '@prisma/client';

export interface ProviderData {
  name: string;
  type: EmailProviderType;
  config: any;
  isActive?: boolean;
  priority?: number;
  maxEmailsPerHour?: number;
  maxEmailsPerDay?: number;
}

export interface ProviderStats {
  total: number;
  active: number;
  inactive: number;
  byType: Record<string, number>;
  usageStats: Array<{
    provider: EmailProvider;
    emailsSent: number;
    successRate: number;
  }>;
}

export interface ProviderUsage {
  providerName: string;
  emailsSent: number;
  emailsDelivered: number;
  emailsFailed: number;
  successRate: number;
  averageDeliveryTime: number;
}

export class ProviderModel {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  /**
   * Create new provider
   */
  async createProvider(data: ProviderData): Promise<EmailProvider> {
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

  /**
   * Get provider by ID
   */
  async getProviderById(id: string): Promise<EmailProvider | null> {
    return this.prisma.emailProvider.findUnique({
      where: { id }
    });
  }

  /**
   * Get provider by name
   */
  async getProviderByName(name: string): Promise<EmailProvider | null> {
    return this.prisma.emailProvider.findUnique({
      where: { name }
    });
  }

  /**
   * Get active provider
   */
  async getActiveProvider(): Promise<EmailProvider | null> {
    return this.prisma.emailProvider.findFirst({
      where: { isActive: true },
      orderBy: { priority: 'asc' }
    });
  }

  /**
   * Update provider
   */
  async updateProvider(id: string, data: Partial<ProviderData>): Promise<EmailProvider> {
    return this.prisma.emailProvider.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date()
      }
    });
  }

  /**
   * Delete provider
   */
  async deleteProvider(id: string): Promise<EmailProvider> {
    return this.prisma.emailProvider.delete({
      where: { id }
    });
  }

  /**
   * List all providers
   */
  async listProviders(): Promise<EmailProvider[]> {
    return this.prisma.emailProvider.findMany({
      orderBy: [
        { priority: 'asc' },
        { createdAt: 'asc' }
      ]
    });
  }

  /**
   * Activate provider (deactivate others)
   */
  async activateProvider(id: string): Promise<EmailProvider> {
    // First deactivate all providers
    await this.prisma.emailProvider.updateMany({
      data: { isActive: false }
    });

    // Then activate the selected provider
    return this.prisma.emailProvider.update({
      where: { id },
      data: {
        isActive: true,
        updatedAt: new Date()
      }
    });
  }

  /**
   * Deactivate provider
   */
  async deactivateProvider(id: string): Promise<EmailProvider> {
    return this.prisma.emailProvider.update({
      where: { id },
      data: {
        isActive: false,
        updatedAt: new Date()
      }
    });
  }

  /**
   * Get provider statistics
   */
  async getProviderStats(): Promise<ProviderStats> {
    const [
      total,
      active,
      byType,
      usageStats
    ] = await Promise.all([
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
      }, {} as Record<string, number>),
      usageStats
    };
  }

  /**
   * Get provider usage statistics
   */
  async getProviderUsageStats(): Promise<Array<{
    provider: EmailProvider;
    emailsSent: number;
    successRate: number;
  }>> {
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

  /**
   * Get provider usage by time period
   */
  async getProviderUsageByPeriod(
    providerName: string,
    startDate: Date,
    endDate: Date
  ): Promise<ProviderUsage> {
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
          const deliveryTime = log.deliveredAt!.getTime() - log.sentAt!.getTime();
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

  /**
   * Update provider configuration
   */
  async updateProviderConfig(id: string, config: any): Promise<EmailProvider> {
    return this.prisma.emailProvider.update({
      where: { id },
      data: {
        config,
        updatedAt: new Date()
      }
    });
  }

  /**
   * Get providers by type
   */
  async getProvidersByType(type: EmailProviderType): Promise<EmailProvider[]> {
    return this.prisma.emailProvider.findMany({
      where: { type },
      orderBy: { priority: 'asc' }
    });
  }

  /**
   * Get backup providers (non-active)
   */
  async getBackupProviders(): Promise<EmailProvider[]> {
    return this.prisma.emailProvider.findMany({
      where: { isActive: false },
      orderBy: { priority: 'asc' }
    });
  }

  /**
   * Update provider priority
   */
  async updateProviderPriority(id: string, priority: number): Promise<EmailProvider> {
    return this.prisma.emailProvider.update({
      where: { id },
      data: {
        priority,
        updatedAt: new Date()
      }
    });
  }

  /**
   * Get provider rate limits
   */
  async getProviderRateLimits(providerName: string): Promise<{
    maxEmailsPerHour: number;
    maxEmailsPerDay: number;
  }> {
    const provider = await this.getProviderByName(providerName);
    if (!provider) {
      throw new Error('Provider not found');
    }

    return {
      maxEmailsPerHour: provider.maxEmailsPerHour,
      maxEmailsPerDay: provider.maxEmailsPerDay
    };
  }

  /**
   * Update provider rate limits
   */
  async updateProviderRateLimits(
    id: string,
    maxEmailsPerHour: number,
    maxEmailsPerDay: number
  ): Promise<EmailProvider> {
    return this.prisma.emailProvider.update({
      where: { id },
      data: {
        maxEmailsPerHour,
        maxEmailsPerDay,
        updatedAt: new Date()
      }
    });
  }

  /**
   * Check if provider name is unique
   */
  async isProviderNameUnique(name: string, excludeId?: string): Promise<boolean> {
    const whereClause: Prisma.EmailProviderWhereInput = { name };
    
    if (excludeId) {
      whereClause.id = { not: excludeId };
    }

    const count = await this.prisma.emailProvider.count({ where: whereClause });
    return count === 0;
  }

  /**
   * Get provider health status
   */
  async getProviderHealthStatus(providerName: string): Promise<{
    isHealthy: boolean;
    lastActivity?: Date;
    errorRate: number;
  }> {
    const recentLogs = await this.prisma.emailLog.findMany({
      where: {
        providerName,
        createdAt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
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
      isHealthy: errorRate < 10, // Consider healthy if error rate < 10%
      ...(lastActivity && { lastActivity }),
      errorRate
    };
  }
}
