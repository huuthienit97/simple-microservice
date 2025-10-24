"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TrackingService = void 0;
const uuid_1 = require("uuid");
class TrackingService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    generateTrackingToken(logId) {
        return `track_${logId}_${(0, uuid_1.v4)()}`;
    }
    async trackEvent(data) {
        try {
            const trackingToken = this.generateTrackingToken(data.logId);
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
            await this.updateEmailLogStatus(data.logId, data.event);
            return tracking;
        }
        catch (error) {
            console.error('Failed to track event:', error);
            throw error;
        }
    }
    async trackOpen(trackingToken, metadata) {
        try {
            const tracking = await this.prisma.emailTracking.findUnique({
                where: { trackingToken },
                include: { log: true }
            });
            if (!tracking) {
                return false;
            }
            const existingOpen = await this.prisma.emailTracking.findFirst({
                where: {
                    logId: tracking.logId,
                    event: 'OPENED'
                }
            });
            if (existingOpen) {
                return true;
            }
            await this.trackEvent({
                logId: tracking.logId,
                event: 'OPENED',
                eventData: { timestamp: new Date(), ...metadata },
                ipAddress: metadata?.ipAddress || undefined,
                userAgent: metadata?.userAgent || undefined
            });
            return true;
        }
        catch (error) {
            console.error('Failed to track email open:', error);
            return false;
        }
    }
    async trackClick(trackingToken, url, metadata) {
        try {
            const tracking = await this.prisma.emailTracking.findUnique({
                where: { trackingToken },
                include: { log: true }
            });
            if (!tracking) {
                return false;
            }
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
        }
        catch (error) {
            console.error('Failed to track link click:', error);
            return false;
        }
    }
    async getEmailTracking(logId) {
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
        }
        catch (error) {
            console.error('Failed to get email tracking:', error);
            return null;
        }
    }
    async getTrackingByToken(trackingToken) {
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
        }
        catch (error) {
            console.error('Failed to get tracking by token:', error);
            return null;
        }
    }
    async getTrackingStats(providerName, days = 30) {
        try {
            const startDate = new Date();
            startDate.setDate(startDate.getDate() - days);
            const whereClause = {
                createdAt: {
                    gte: startDate
                }
            };
            if (providerName) {
                whereClause.log = {
                    providerName
                };
            }
            const [totalEmails, openedEmails, clickedEmails, bouncedEmails] = await Promise.all([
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
        }
        catch (error) {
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
    async updateEmailLogStatus(logId, event) {
        try {
            let status;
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
                    status = 'BOUNCED';
                    break;
                default:
                    return;
            }
            await this.prisma.emailLog.update({
                where: { id: logId },
                data: {
                    status: status,
                    updatedAt: new Date()
                }
            });
        }
        catch (error) {
            console.error('Failed to update email log status:', error);
        }
    }
    createTrackingPixelUrl(trackingToken, baseUrl) {
        return `${baseUrl}/api/tracking/${trackingToken}/pixel.gif`;
    }
    createTrackingLinkUrl(trackingToken, originalUrl, baseUrl) {
        const encodedUrl = encodeURIComponent(originalUrl);
        return `${baseUrl}/api/tracking/link/${trackingToken}?url=${encodedUrl}`;
    }
    async getTrackingEventsByEmail(toEmail, limit = 50) {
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
        }
        catch (error) {
            console.error('Failed to get tracking events by email:', error);
            return [];
        }
    }
    async cleanupOldTrackingData(daysToKeep = 90) {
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
        }
        catch (error) {
            console.error('Failed to cleanup old tracking data:', error);
            return 0;
        }
    }
    async getTrackingAnalytics(providerName, days = 30) {
        try {
            const startDate = new Date();
            startDate.setDate(startDate.getDate() - days);
            const whereClause = {
                createdAt: {
                    gte: startDate
                }
            };
            if (providerName) {
                whereClause.log = {
                    providerName
                };
            }
            const eventsByType = await this.prisma.emailTracking.groupBy({
                by: ['event'],
                where: whereClause,
                _count: true
            });
            const byEvent = eventsByType.reduce((acc, item) => {
                acc[item.event] = item._count;
                return acc;
            }, {});
            const eventsByDay = await this.prisma.emailTracking.groupBy({
                by: ['createdAt'],
                where: whereClause,
                _count: true
            });
            const byDay = eventsByDay.map(event => ({
                date: event.createdAt.toISOString().split('T')[0],
                events: event._count
            }));
            const clickedEvents = await this.prisma.emailTracking.findMany({
                where: {
                    ...whereClause,
                    event: 'CLICKED'
                },
                select: {
                    eventData: true
                }
            });
            const urlCounts = new Map();
            clickedEvents.forEach(event => {
                const url = event.eventData?.url;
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
                byDay: byDay.filter(day => day.date).map(day => ({ date: day.date, events: day.events })),
                topUrls
            };
        }
        catch (error) {
            console.error('Failed to get tracking analytics:', error);
            return {
                byEvent: {},
                byDay: [],
                topUrls: []
            };
        }
    }
}
exports.TrackingService = TrackingService;
//# sourceMappingURL=trackingService.js.map