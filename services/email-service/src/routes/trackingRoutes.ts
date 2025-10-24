/**
 * Tracking Routes
 */

import { Router } from 'express';
import { TrackingController } from '../controllers/trackingController';
import { TrackingService } from '../services/trackingService';
import { trackingRateLimit, analyticsRateLimit, apiRateLimit } from '../middleware/rateLimitMiddleware';
import { authMiddleware, requireEmailPermission, adminOnly } from '../middleware/authMiddleware';
import {
  validateToken,
  validateEmailParam,
  validateLinkTracking,
  validateCustomEvent,
  validateDateRange,
  validatePagination,
  validateId
} from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';

export function createTrackingRoutes(trackingService: TrackingService): Router {
  const router = Router();
  const trackingController = new TrackingController(trackingService);

  // Apply rate limiting to all routes
  router.use(apiRateLimit);

  // Get tracking information by token
  router.get(
    '/:token',
    authMiddleware,
    requireEmailPermission('read'),
    validateToken,
    asyncHandler(trackingController.getTrackingInfo.bind(trackingController))
  );

  // Get tracking pixel (1x1 transparent GIF)
  router.get(
    '/:token/pixel.gif',
    trackingRateLimit,
    validateToken,
    asyncHandler(trackingController.getTrackingPixel.bind(trackingController))
  );

  // Track link click
  router.get(
    '/link/:token',
    trackingRateLimit,
    validateLinkTracking,
    asyncHandler(trackingController.trackLinkClick.bind(trackingController))
  );

  // Get tracking statistics
  router.get(
    '/stats/overview',
    authMiddleware,
    requireEmailPermission('read'),
    validateDateRange,
    asyncHandler(trackingController.getTrackingStats.bind(trackingController))
  );

  // Get tracking analytics
  router.get(
    '/analytics/summary',
    authMiddleware,
    requireEmailPermission('read'),
    analyticsRateLimit,
    validateDateRange,
    asyncHandler(trackingController.getTrackingAnalytics.bind(trackingController))
  );

  // Get tracking events by email
  router.get(
    '/email/:email',
    authMiddleware,
    requireEmailPermission('read'),
    validateEmailParam,
    validatePagination,
    asyncHandler(trackingController.getTrackingEventsByEmail.bind(trackingController))
  );

  // Create tracking pixel URL
  router.post(
    '/pixel/create',
    authMiddleware,
    requireEmailPermission('write'),
    asyncHandler(trackingController.createTrackingPixelUrl.bind(trackingController))
  );

  // Create tracking link URL
  router.post(
    '/link/create',
    authMiddleware,
    requireEmailPermission('write'),
    asyncHandler(trackingController.createTrackingLinkUrl.bind(trackingController))
  );

  // Track custom event
  router.post(
    '/event',
    authMiddleware,
    requireEmailPermission('write'),
    validateCustomEvent,
    asyncHandler(trackingController.trackCustomEvent.bind(trackingController))
  );

  // Cleanup old tracking data (admin only)
  router.post(
    '/cleanup',
    authMiddleware,
    adminOnly,
    asyncHandler(trackingController.cleanupOldTrackingData.bind(trackingController))
  );

  // Get email tracking by log ID
  router.get(
    '/log/:logId',
    authMiddleware,
    requireEmailPermission('read'),
    validateId,
    asyncHandler(trackingController.getEmailTracking.bind(trackingController))
  );

  return router;
}
