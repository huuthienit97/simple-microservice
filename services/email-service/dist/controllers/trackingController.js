"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TrackingController = void 0;
class TrackingController {
    constructor(trackingService) {
        this.trackingService = trackingService;
    }
    async getTrackingInfo(req, res) {
        try {
            const { token } = req.params;
            if (!token) {
                res.status(400).json({
                    success: false,
                    error: 'Tracking token is required'
                });
                return;
            }
            const trackingInfo = await this.trackingService.getTrackingByToken(token);
            if (!trackingInfo) {
                res.status(404).json({
                    success: false,
                    error: 'Tracking information not found'
                });
                return;
            }
            res.status(200).json({
                success: true,
                tracking: trackingInfo
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async getTrackingPixel(req, res) {
        try {
            const { token } = req.params;
            if (!token) {
                res.status(400).json({
                    success: false,
                    error: 'Tracking token is required'
                });
                return;
            }
            const ipAddress = req.ip || req.connection.remoteAddress || req.socket.remoteAddress;
            const userAgent = req.get('User-Agent');
            const success = await this.trackingService.trackOpen(token, {
                ...(ipAddress && { ipAddress }),
                ...(userAgent && { userAgent })
            });
            if (success) {
                const gif = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
                res.set({
                    'Content-Type': 'image/gif',
                    'Content-Length': gif.length.toString(),
                    'Cache-Control': 'no-cache, no-store, must-revalidate',
                    'Pragma': 'no-cache',
                    'Expires': '0'
                });
                res.send(gif);
            }
            else {
                res.status(404).send('Not Found');
            }
        }
        catch (error) {
            res.status(500).send('Internal Server Error');
        }
    }
    async trackLinkClick(req, res) {
        try {
            const { token } = req.params;
            const { url } = req.query;
            if (!token || !url) {
                res.status(400).json({
                    success: false,
                    error: 'Tracking token and URL are required'
                });
                return;
            }
            const ipAddress = req.ip || req.connection.remoteAddress || req.socket.remoteAddress;
            const userAgent = req.get('User-Agent');
            const success = await this.trackingService.trackClick(token, url, {
                ...(ipAddress && { ipAddress }),
                ...(userAgent && { userAgent })
            });
            if (success) {
                res.redirect(url);
            }
            else {
                res.status(404).json({
                    success: false,
                    error: 'Tracking token not found'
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
    async getTrackingStats(req, res) {
        try {
            const { provider, days } = req.query;
            const daysNumber = days ? parseInt(days) : 30;
            const stats = await this.trackingService.getTrackingStats(provider, daysNumber);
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
    async getTrackingAnalytics(req, res) {
        try {
            const { provider, days } = req.query;
            const daysNumber = days ? parseInt(days) : 30;
            const analytics = await this.trackingService.getTrackingAnalytics(provider, daysNumber);
            res.status(200).json({
                success: true,
                analytics
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async getTrackingEventsByEmail(req, res) {
        try {
            const { email } = req.params;
            const { limit } = req.query;
            if (!email) {
                res.status(400).json({
                    success: false,
                    error: 'Email address is required'
                });
                return;
            }
            const events = await this.trackingService.getTrackingEventsByEmail(email, limit ? parseInt(limit) : 50);
            res.status(200).json({
                success: true,
                events
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async createTrackingPixelUrl(req, res) {
        try {
            const { logId } = req.body;
            const baseUrl = req.get('host') || 'localhost:6003';
            if (!logId) {
                res.status(400).json({
                    success: false,
                    error: 'Log ID is required'
                });
                return;
            }
            const trackingToken = this.trackingService.generateTrackingToken(logId);
            const pixelUrl = this.trackingService.createTrackingPixelUrl(trackingToken, `http://${baseUrl}`);
            res.status(200).json({
                success: true,
                trackingToken,
                pixelUrl
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async createTrackingLinkUrl(req, res) {
        try {
            const { logId, originalUrl } = req.body;
            const baseUrl = req.get('host') || 'localhost:6003';
            if (!logId || !originalUrl) {
                res.status(400).json({
                    success: false,
                    error: 'Log ID and original URL are required'
                });
                return;
            }
            const trackingToken = this.trackingService.generateTrackingToken(logId);
            const linkUrl = this.trackingService.createTrackingLinkUrl(trackingToken, originalUrl, `http://${baseUrl}`);
            res.status(200).json({
                success: true,
                trackingToken,
                linkUrl
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async trackCustomEvent(req, res) {
        try {
            const { logId, event, eventData, ipAddress, userAgent } = req.body;
            if (!logId || !event) {
                res.status(400).json({
                    success: false,
                    error: 'Log ID and event are required'
                });
                return;
            }
            const tracking = await this.trackingService.trackEvent({
                logId,
                event,
                eventData,
                ipAddress: ipAddress || req.ip,
                userAgent: userAgent || req.get('User-Agent')
            });
            res.status(200).json({
                success: true,
                tracking
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async cleanupOldTrackingData(req, res) {
        try {
            const { daysToKeep } = req.body;
            const days = daysToKeep || 90;
            const deletedCount = await this.trackingService.cleanupOldTrackingData(days);
            res.status(200).json({
                success: true,
                message: `Cleaned up ${deletedCount} old tracking records`,
                deletedCount
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    }
    async getEmailTracking(req, res) {
        try {
            const { logId } = req.params;
            if (!logId) {
                res.status(400).json({
                    success: false,
                    error: 'Log ID is required'
                });
                return;
            }
            const tracking = await this.trackingService.getEmailTracking(logId);
            if (!tracking) {
                res.status(404).json({
                    success: false,
                    error: 'Email tracking not found'
                });
                return;
            }
            res.status(200).json({
                success: true,
                tracking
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
exports.TrackingController = TrackingController;
//# sourceMappingURL=trackingController.js.map