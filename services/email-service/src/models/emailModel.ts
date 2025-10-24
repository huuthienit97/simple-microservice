/**
 * Email Model for Database Operations
 */

import { PrismaClient, EmailQueue, EmailLog, EmailStatus, Prisma } from '@prisma/client';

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

export class EmailModel {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  /**
   * Create email queue entry
   */
  async createQueueEntry(data: EmailQueueData): Promise<EmailQueue> {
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

  /**
   * Get queue entry by ID
   */
  async getQueueEntry(id: string): Promise<EmailQueue | null> {
    return this.prisma.emailQueue.findUnique({
      where: { id },
      include: {
        template: true,
        provider: true,
        emailLogs: true
      }
    });
  }

  /**
   * Update queue entry status
   */
  async updateQueueStatus(id: string, status: EmailStatus, errorMessage?: string): Promise<EmailQueue> {
    const updateData: Prisma.EmailQueueUpdateInput = {
      status,
      updatedAt: new Date()
    };

    if (status === 'SENT') {
      updateData.sentAt = new Date();
    } else if (status === 'FAILED') {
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

  /**
   * Increment retry count
   */
  async incrementRetryCount(id: string): Promise<EmailQueue> {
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

  /**
   * Get pending emails for processing
   */
  async getPendingEmails(limit: number = 10): Promise<EmailQueue[]> {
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

  /**
   * Get failed emails for retry
   */
  async getFailedEmails(limit: number = 10): Promise<EmailQueue[]> {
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

  /**
   * Cancel scheduled email
   */
  async cancelEmail(id: string): Promise<EmailQueue> {
    return this.prisma.emailQueue.update({
      where: { id },
      data: {
        status: 'CANCELLED',
        updatedAt: new Date()
      }
    });
  }

  /**
   * Get queue statistics
   */
  async getQueueStats(): Promise<EmailQueueStats> {
    const [
      total,
      pending,
      processing,
      sent,
      failed,
      cancelled,
      byProvider,
      byPriority
    ] = await Promise.all([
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
      }, {} as Record<string, number>),
      byPriority: byPriority.reduce((acc, item) => {
        acc[item.priority] = item._count;
        return acc;
      }, {} as Record<number, number>)
    };
  }

  /**
   * Cleanup old queue entries
   */
  async cleanupOldEntries(daysToKeep: number = 7): Promise<number> {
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

  /**
   * Create email log entry
   */
  async createLogEntry(data: EmailLogData): Promise<EmailLog> {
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

  /**
   * Get email log by ID
   */
  async getLogEntry(id: string): Promise<EmailLog | null> {
    return this.prisma.emailLog.findUnique({
      where: { id },
      include: {
        queue: true,
        provider: true,
        tracking: true
      }
    });
  }

  /**
   * Update email log status
   */
  async updateLogStatus(id: string, status: EmailStatus, metadata?: any): Promise<EmailLog> {
    const updateData: Prisma.EmailLogUpdateInput = {
      status,
      updatedAt: new Date()
    };

    if (status === 'DELIVERED' && !updateData.deliveredAt) {
      updateData.deliveredAt = new Date();
    } else if (status === 'OPENED' && !updateData.openedAt) {
      updateData.openedAt = new Date();
    } else if (status === 'CLICKED' && !updateData.clickedAt) {
      updateData.clickedAt = new Date();
    } else if (status === 'BOUNCED' && !updateData.bouncedAt) {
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

  /**
   * Get email logs by queue ID
   */
  async getLogsByQueueId(queueId: string): Promise<EmailLog[]> {
    return this.prisma.emailLog.findMany({
      where: { queueId },
      orderBy: { createdAt: 'desc' }
    });
  }

  /**
   * Get email logs by provider
   */
  async getLogsByProvider(providerName: string, limit: number = 100): Promise<EmailLog[]> {
    return this.prisma.emailLog.findMany({
      where: { providerName },
      orderBy: { createdAt: 'desc' },
      take: limit
    });
  }

  /**
   * Get email delivery statistics
   */
  async getDeliveryStats(providerName?: string, days: number = 30): Promise<{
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
  }> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const whereClause: Prisma.EmailLogWhereInput = {
      createdAt: {
        gte: startDate
      }
    };

    if (providerName) {
      whereClause.providerName = providerName;
    }

    const [
      total,
      sent,
      delivered,
      opened,
      clicked,
      bounced,
      failed
    ] = await Promise.all([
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

  /**
   * Cleanup old log entries
   */
  async cleanupOldLogs(daysToKeep: number = 90): Promise<number> {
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
