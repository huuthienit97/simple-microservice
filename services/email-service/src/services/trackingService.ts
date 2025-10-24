/**
 * Tracking Service for email events
 */

import { PrismaClient, EmailTracking, TrackingEvent } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

export interface TrackingData {
  logId: string;
  event: TrackingEvent;
  eventData?: any;
  ipAddress?: string;
  userAgent?: string;
}

export interface TrackingInfo {
  token: string;
  logId: string;
  toEmail: string;
  subject: string;
  provider: string;
  sentAt?: Date;
  events: Array<{
    event: TrackingEvent;
    timestamp: Date;
    data?: any;
  }>;
}

export interface TrackingStats {
  totalEmails: number;
  openedEmails: number;
  clickedEmails: number;
  bouncedEmails: number;
  openRate: number;
  clickRate: number;
  bounceRate: number;
}

export class TrackingService {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  /**
   * Generate unique tracking token
   */
  generateTrackingToken(logId: string): string {
    return `track_${logId}_${uuidv4()}`;
  }

  /**
   * Track email event
   */
  async trackEvent(data: TrackingData): Promise<EmailTracking> {
    try {
      // Generate tracking token if not provided
      const trackingToken = this.generateTrackingToken(data.logId);

      // Create tracking entry
      const tracking = await this.prisma.emailTracking.create({
        data: {
          logId: data.logId,
          trackingToken,
          event: data.event,
          eventData: data.eventData,
          ipAddress: data.ipAddress || null,
          userAgent: data.userAgent || null
        }
      });

      // Update email log status based on event
      await this.updateEmailLogStatus(data.logId, data.event);

      return tracking;
    } catch (error) {
      console.error('Failed to track event:', error);
      throw error;
    }
  }

  /**
   * Track email open
   */
  async trackOpen(trackingToken: string, metadata?: { ipAddress?: string; userAgent?: string }): Promise<boolean> {
    try {
      const tracking = await this.prisma.emailTracking.findUnique({
        where: { trackingToken },
        include: { log: true }
      });

      if (!tracking) {
        return false;
      }

      // Check if already tracked
      const existingOpen = await this.prisma.emailTracking.findFirst({
        where: {
          logId: tracking.logId,
          event: 'OPENED'
        }
      });

      if (existingOpen) {
        return true; // Already tracked
      }

      // Create open tracking
      await this.trackEvent({
        logId: tracking.logId,
        event: 'OPENED',
        eventData: { timestamp: new Date(), ...metadata },
        ipAddress: metadata?.ipAddress || undefined,
        userAgent: metadata?.userAgent || undefined
      });

      return true;
    } catch (error) {
      console.error('Failed to track email open:', error);
      return false;
    }
  }

  /**
   * Track link click
   */
  async trackClick(trackingToken: string, url: string, metadata?: { ipAddress?: string; userAgent?: string }): Promise<boolean> {
    try {
      const tracking = await this.prisma.emailTracking.findUnique({
        where: { trackingToken },
        include: { log: true }
      });

      if (!tracking) {
        return false;
      }

      // Create click tracking
      await this.trackEvent({
        logId: tracking.logId,
        event: 'CLICKED',
        eventData: { 
          url, 
          timestamp: new Date(),
          ...metadata 
        },
        ipAddress: metadata?.ipAddress || undefined,
        userAgent: metadata?.userAgent || undefined
      });

      return true;
    } catch (error) {
      console.error('Failed to track link click:', error);
      return false;
    }
  }

  /**
   * Get email tracking information
   */
  async getEmailTracking(logId: string): Promise<TrackingInfo | null> {
    try {
      const emailLog = await this.prisma.emailLog.findUnique({
        where: { id: logId },
        include: {
          tracking: {
            orderBy: { createdAt: 'asc' }
          }
        }
      });

      if (!emailLog) {
        return null;
      }

      const events = emailLog.tracking.map(track => ({
        event: track.event,
        timestamp: track.createdAt,
        data: track.eventData
      }));

      return {
        token: emailLog.tracking[0]?.trackingToken || '',
        logId: emailLog.id,
        toEmail: emailLog.toEmail,
        subject: emailLog.subject,
        provider: emailLog.providerName,
        sentAt: emailLog.sentAt || undefined,
        events
      };
    } catch (error) {
      console.error('Failed to get email tracking:', error);
      return null;
    }
  }

  /**
   * Get tracking info by token
   */
  async getTrackingByToken(trackingToken: string): Promise<TrackingInfo | null> {
    try {
      const tracking = await this.prisma.emailTracking.findUnique({
        where: { trackingToken },
        include: {
          log: {
            include: {
              tracking: {
                orderBy: { createdAt: 'asc' }
              }
            }
          }
        }
      });

      if (!tracking) {
        return null;
      }

      const events = tracking.log.tracking.map(track => ({
        event: track.event,
        timestamp: track.createdAt,
        data: track.eventData
      }));

      return {
        token: trackingToken,
        logId: tracking.logId,
        toEmail: tracking.log.toEmail,
        subject: tracking.log.subject,
        provider: tracking.log.providerName,
        sentAt: tracking.log.sentAt || undefined,
        events
      };
    } catch (error) {
      console.error('Failed to get tracking by token:', error);
      return null;
    }
  }

  /**
   * Get tracking statistics
   */
  async getTrackingStats(providerName?: string, days: number = 30): Promise<TrackingStats> {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const whereClause: any = {
        createdAt: {
          gte: startDate
        }
      };

      if (providerName) {
        whereClause.log = {
          providerName
        };
      }

      const [
        totalEmails,
        openedEmails,
        clickedEmails,
        bouncedEmails
      ] = await Promise.all([
        this.prisma.emailLog.count({
          where: whereClause
        }),
        this.prisma.emailTracking.count({
          where: {
            ...whereClause,
            event: 'OPENED'
          }
        }),
        this.prisma.emailTracking.count({
          where: {
            ...whereClause,
            event: 'CLICKED'
          }
        }),
        this.prisma.emailTracking.count({
          where: {
            ...whereClause,
            event: 'BOUNCED'
          }
        })
      ]);

      return {
        totalEmails,
        openedEmails,
        clickedEmails,
        bouncedEmails,
        openRate: totalEmails > 0 ? (openedEmails / totalEmails) * 100 : 0,
        clickRate: openedEmails > 0 ? (clickedEmails / openedEmails) * 100 : 0,
        bounceRate: totalEmails > 0 ? (bouncedEmails / totalEmails) * 100 : 0
      };
    } catch (error) {
      console.error('Failed to get tracking stats:', error);
      return {
        totalEmails: 0,
        openedEmails: 0,
        clickedEmails: 0,
        bouncedEmails: 0,
        openRate: 0,
        clickRate: 0,
        bounceRate: 0
      };
    }
  }

  /**
   * Update email log status based on tracking event
   */
  private async updateEmailLogStatus(logId: string, event: TrackingEvent): Promise<void> {
    try {
      let status: string;

      switch (event) {
        case 'DELIVERED':
          status = 'DELIVERED';
          break;
        case 'OPENED':
          status = 'OPENED';
          break;
        case 'CLICKED':
          status = 'CLICKED';
          break;
        case 'BOUNCED':
          status = 'BOUNCED';
          break;
        case 'COMPLAINED':
          status = 'BOUNCED'; // Treat complaints as bounces
          break;
        default:
          return; // No status update needed
      }

      await this.prisma.emailLog.update({
        where: { id: logId },
        data: {
          status: status as any,
          updatedAt: new Date()
        }
      });
    } catch (error) {
      console.error('Failed to update email log status:', error);
    }
  }

  /**
   * Create tracking pixel URL
   */
  createTrackingPixelUrl(trackingToken: string, baseUrl: string): string {
    return `${baseUrl}/api/tracking/${trackingToken}/pixel.gif`;
  }

  /**
   * Create tracking link URL
   */
  createTrackingLinkUrl(trackingToken: string, originalUrl: string, baseUrl: string): string {
    const encodedUrl = encodeURIComponent(originalUrl);
    return `${baseUrl}/api/tracking/link/${trackingToken}?url=${encodedUrl}`;
  }

  /**
   * Get tracking events by email
   */
  async getTrackingEventsByEmail(toEmail: string, limit: number = 50): Promise<TrackingInfo[]> {
    try {
      const emailLogs = await this.prisma.emailLog.findMany({
        where: { toEmail },
        include: {
          tracking: {
            orderBy: { createdAt: 'desc' }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: limit
      });

      return emailLogs.map(log => ({
        token: log.tracking[0]?.trackingToken || '',
        logId: log.id,
        toEmail: log.toEmail,
        subject: log.subject,
        provider: log.providerName,
        sentAt: log.sentAt || undefined,
        events: log.tracking.map(track => ({
          event: track.event,
          timestamp: track.createdAt,
          data: track.eventData
        }))
      }));
    } catch (error) {
      console.error('Failed to get tracking events by email:', error);
      return [];
    }
  }

  /**
   * Clean up old tracking data
   */
  async cleanupOldTrackingData(daysToKeep: number = 90): Promise<number> {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

      const result = await this.prisma.emailTracking.deleteMany({
        where: {
          createdAt: {
            lt: cutoffDate
          }
        }
      });

      return result.count;
    } catch (error) {
      console.error('Failed to cleanup old tracking data:', error);
      return 0;
    }
  }

  /**
   * Get tracking analytics
   */
  async getTrackingAnalytics(providerName?: string, days: number = 30): Promise<{
    byEvent: Record<string, number>;
    byDay: Array<{ date: string; events: number }>;
    topUrls: Array<{ url: string; clicks: number }>;
  }> {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const whereClause: any = {
        createdAt: {
          gte: startDate
        }
      };

      if (providerName) {
        whereClause.log = {
          providerName
        };
      }

      // Get events by type
      const eventsByType = await this.prisma.emailTracking.groupBy({
        by: ['event'],
        where: whereClause,
        _count: true
      });

      const byEvent = eventsByType.reduce((acc, item) => {
        acc[item.event] = item._count;
        return acc;
      }, {} as Record<string, number>);

      // Get events by day
      const eventsByDay = await this.prisma.emailTracking.groupBy({
        by: ['createdAt'],
        where: whereClause,
        _count: true
      });

      const byDay = eventsByDay.map(event => ({
        date: event.createdAt.toISOString().split('T')[0],
        events: event._count
      }));

      // Get top clicked URLs
      const clickedEvents = await this.prisma.emailTracking.findMany({
        where: {
          ...whereClause,
          event: 'CLICKED'
        },
        select: {
          eventData: true
        }
      });

      const urlCounts = new Map<string, number>();
      clickedEvents.forEach(event => {
        const url = (event.eventData as any)?.url;
        if (url) {
          urlCounts.set(url, (urlCounts.get(url) || 0) + 1);
        }
      });

      const topUrls = Array.from(urlCounts.entries())
        .map(([url, clicks]) => ({ url, clicks }))
        .sort((a, b) => b.clicks - a.clicks)
        .slice(0, 10);

      return {
        byEvent,
        byDay: byDay.filter(day => day.date).map(day => ({ date: day.date!, events: day.events })),
        topUrls
      };
    } catch (error) {
      console.error('Failed to get tracking analytics:', error);
      return {
        byEvent: {},
        byDay: [],
        topUrls: []
      };
    }
  }
}
