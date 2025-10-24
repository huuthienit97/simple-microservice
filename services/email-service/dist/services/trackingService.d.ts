import { PrismaClient, EmailTracking, TrackingEvent } from '@prisma/client';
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
export declare class TrackingService {
    private prisma;
    constructor(prisma: PrismaClient);
    generateTrackingToken(logId: string): string;
    trackEvent(data: TrackingData): Promise<EmailTracking>;
    trackOpen(trackingToken: string, metadata?: {
        ipAddress?: string;
        userAgent?: string;
    }): Promise<boolean>;
    trackClick(trackingToken: string, url: string, metadata?: {
        ipAddress?: string;
        userAgent?: string;
    }): Promise<boolean>;
    getEmailTracking(logId: string): Promise<TrackingInfo | null>;
    getTrackingByToken(trackingToken: string): Promise<TrackingInfo | null>;
    getTrackingStats(providerName?: string, days?: number): Promise<TrackingStats>;
    private updateEmailLogStatus;
    createTrackingPixelUrl(trackingToken: string, baseUrl: string): string;
    createTrackingLinkUrl(trackingToken: string, originalUrl: string, baseUrl: string): string;
    getTrackingEventsByEmail(toEmail: string, limit?: number): Promise<TrackingInfo[]>;
    cleanupOldTrackingData(daysToKeep?: number): Promise<number>;
    getTrackingAnalytics(providerName?: string, days?: number): Promise<{
        byEvent: Record<string, number>;
        byDay: Array<{
            date: string;
            events: number;
        }>;
        topUrls: Array<{
            url: string;
            clicks: number;
        }>;
    }>;
}
//# sourceMappingURL=trackingService.d.ts.map