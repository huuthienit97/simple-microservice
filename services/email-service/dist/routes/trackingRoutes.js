"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createTrackingRoutes = createTrackingRoutes;
const express_1 = require("express");
const trackingController_1 = require("../controllers/trackingController");
const rateLimitMiddleware_1 = require("../middleware/rateLimitMiddleware");
const authMiddleware_1 = require("../middleware/authMiddleware");
const validation_1 = require("../middleware/validation");
const errorHandler_1 = require("../middleware/errorHandler");
function createTrackingRoutes(trackingService) {
    const router = (0, express_1.Router)();
    const trackingController = new trackingController_1.TrackingController(trackingService);
    router.use(rateLimitMiddleware_1.apiRateLimit);
    router.get('/:token', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('read'), validation_1.validateToken, (0, errorHandler_1.asyncHandler)(trackingController.getTrackingInfo.bind(trackingController)));
    router.get('/:token/pixel.gif', rateLimitMiddleware_1.trackingRateLimit, validation_1.validateToken, (0, errorHandler_1.asyncHandler)(trackingController.getTrackingPixel.bind(trackingController)));
    router.get('/link/:token', rateLimitMiddleware_1.trackingRateLimit, validation_1.validateLinkTracking, (0, errorHandler_1.asyncHandler)(trackingController.trackLinkClick.bind(trackingController)));
    router.get('/stats/overview', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('read'), validation_1.validateDateRange, (0, errorHandler_1.asyncHandler)(trackingController.getTrackingStats.bind(trackingController)));
    router.get('/analytics/summary', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('read'), rateLimitMiddleware_1.analyticsRateLimit, validation_1.validateDateRange, (0, errorHandler_1.asyncHandler)(trackingController.getTrackingAnalytics.bind(trackingController)));
    router.get('/email/:email', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('read'), validation_1.validateEmailParam, validation_1.validatePagination, (0, errorHandler_1.asyncHandler)(trackingController.getTrackingEventsByEmail.bind(trackingController)));
    router.post('/pixel/create', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('write'), (0, errorHandler_1.asyncHandler)(trackingController.createTrackingPixelUrl.bind(trackingController)));
    router.post('/link/create', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('write'), (0, errorHandler_1.asyncHandler)(trackingController.createTrackingLinkUrl.bind(trackingController)));
    router.post('/event', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('write'), validation_1.validateCustomEvent, (0, errorHandler_1.asyncHandler)(trackingController.trackCustomEvent.bind(trackingController)));
    router.post('/cleanup', authMiddleware_1.authMiddleware, authMiddleware_1.adminOnly, (0, errorHandler_1.asyncHandler)(trackingController.cleanupOldTrackingData.bind(trackingController)));
    router.get('/log/:logId', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('read'), validation_1.validateId, (0, errorHandler_1.asyncHandler)(trackingController.getEmailTracking.bind(trackingController)));
    return router;
}
//# sourceMappingURL=trackingRoutes.js.map