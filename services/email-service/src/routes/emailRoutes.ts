/**
 * Email Routes
 */

import { Router } from 'express';
import { EmailController } from '../controllers/emailController';
import { EmailModel } from '../models/emailModel';
import { TemplateService } from '../services/templateService';
import { ProviderService } from '../services/providerService';
import { RateLimitService } from '../services/rateLimitService';
import { authMiddleware, serviceAuthMiddleware, requireEmailPermission } from '../middleware/authMiddleware';
import { 
  emailRateLimit, 
  bulkEmailRateLimit, 
  emailAddressRateLimit,
  apiRateLimit 
} from '../middleware/rateLimitMiddleware';
import {
  validateEmail,
  validateBulkEmail,
  validateId,
  validateScheduleEmail,
  validateRetryEmail,
  validateCancelEmail,
  validateDateRange
} from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';

export function createEmailRoutes(
  emailModel: EmailModel,
  templateService: TemplateService,
  providerService: ProviderService,
  rateLimitService: RateLimitService
): Router {
  const router = Router();
  const emailController = new EmailController(
    emailModel,
    templateService,
    providerService,
    rateLimitService
  );

  // Apply rate limiting to all routes
  router.use(apiRateLimit);

  // Send single email
  router.post(
    '/send',
    authMiddleware,
    requireEmailPermission('write'),
    emailRateLimit,
    emailAddressRateLimit(rateLimitService),
    validateEmail,
    asyncHandler(emailController.sendEmail.bind(emailController))
  );

  // Send bulk emails
  router.post(
    '/send-bulk',
    authMiddleware,
    requireEmailPermission('write'),
    bulkEmailRateLimit,
    validateBulkEmail,
    asyncHandler(emailController.sendBulkEmail.bind(emailController))
  );

  // Send email using template
  router.post(
    '/send-template',
    authMiddleware,
    requireEmailPermission('write'),
    emailRateLimit,
    emailAddressRateLimit(rateLimitService),
    validateEmail,
    asyncHandler(emailController.sendTemplateEmail.bind(emailController))
  );

  // Schedule email for later sending
  router.post(
    '/schedule',
    authMiddleware,
    requireEmailPermission('write'),
    emailRateLimit,
    validateScheduleEmail,
    asyncHandler(emailController.scheduleEmail.bind(emailController))
  );

  // Get email status
  router.get(
    '/status/:id',
    authMiddleware,
    requireEmailPermission('read'),
    validateId,
    asyncHandler(emailController.getEmailStatus.bind(emailController))
  );

  // Cancel scheduled email
  router.delete(
    '/:id',
    authMiddleware,
    requireEmailPermission('write'),
    validateCancelEmail,
    asyncHandler(emailController.cancelEmail.bind(emailController))
  );

  // Retry failed email
  router.post(
    '/:id/retry',
    authMiddleware,
    requireEmailPermission('write'),
    validateRetryEmail,
    asyncHandler(emailController.retryEmail.bind(emailController))
  );

  // Get delivery statistics
  router.get(
    '/stats/delivery',
    authMiddleware,
    requireEmailPermission('read'),
    validateDateRange,
    asyncHandler(emailController.getDeliveryStats.bind(emailController))
  );

  // Get queue statistics
  router.get(
    '/stats/queue',
    authMiddleware,
    requireEmailPermission('read'),
    asyncHandler(emailController.getQueueStats.bind(emailController))
  );

  // Cleanup old records (admin only)
  router.post(
    '/cleanup',
    authMiddleware,
    requireEmailPermission('manage'),
    asyncHandler(emailController.cleanupOldRecords.bind(emailController))
  );

  // Service-to-service endpoints (no auth required)
  router.post(
    '/service/send',
    serviceAuthMiddleware,
    emailRateLimit,
    emailAddressRateLimit(rateLimitService),
    validateEmail,
    asyncHandler(emailController.sendEmail.bind(emailController))
  );

  router.post(
    '/service/send-template',
    serviceAuthMiddleware,
    emailRateLimit,
    emailAddressRateLimit(rateLimitService),
    validateEmail,
    asyncHandler(emailController.sendTemplateEmail.bind(emailController))
  );

  router.post(
    '/service/schedule',
    serviceAuthMiddleware,
    emailRateLimit,
    validateScheduleEmail,
    asyncHandler(emailController.scheduleEmail.bind(emailController))
  );

  router.get(
    '/service/status/:id',
    serviceAuthMiddleware,
    validateId,
    asyncHandler(emailController.getEmailStatus.bind(emailController))
  );

  router.post(
    '/service/:id/retry',
    serviceAuthMiddleware,
    validateRetryEmail,
    asyncHandler(emailController.retryEmail.bind(emailController))
  );

  return router;
}
