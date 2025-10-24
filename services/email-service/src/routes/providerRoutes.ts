/**
 * Provider Routes
 */

import { Router } from 'express';
import { ProviderController } from '../controllers/providerController';
import { ProviderService } from '../services/providerService';
import { ProviderModel } from '../models/providerModel';
import { authMiddleware, requireEmailPermission, adminOnly, superAdminOnly } from '../middleware/authMiddleware';
import { providerRateLimit, apiRateLimit } from '../middleware/rateLimitMiddleware';
import {
  validateProvider,
  validateProviderConfig,
  validateId,
  validateName
} from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';

export function createProviderRoutes(
  providerService: ProviderService,
  providerModel: ProviderModel
): Router {
  const router = Router();
  const providerController = new ProviderController(providerService, providerModel);

  // Apply rate limiting to all routes
  router.use(apiRateLimit);

  // List all providers
  router.get(
    '/',
    authMiddleware,
    requireEmailPermission('read'),
    asyncHandler(providerController.listProviders.bind(providerController))
  );

  // Get active provider
  router.get(
    '/active',
    authMiddleware,
    requireEmailPermission('read'),
    asyncHandler(providerController.getActiveProvider.bind(providerController))
  );

  // Get provider by name
  router.get(
    '/:name',
    authMiddleware,
    requireEmailPermission('read'),
    validateName,
    asyncHandler(providerController.getProvider.bind(providerController))
  );

  // Add new provider (admin only)
  router.post(
    '/',
    authMiddleware,
    superAdminOnly,
    providerRateLimit,
    validateProvider,
    asyncHandler(providerController.addProvider.bind(providerController))
  );

  // Update provider configuration (admin only)
  router.put(
    '/:name/config',
    authMiddleware,
    adminOnly,
    providerRateLimit,
    validateProviderConfig,
    asyncHandler(providerController.updateProvider.bind(providerController))
  );

  // Activate provider (admin only)
  router.put(
    '/:name/activate',
    authMiddleware,
    adminOnly,
    validateName,
    asyncHandler(providerController.activateProvider.bind(providerController))
  );

  // Remove provider (super admin only)
  router.delete(
    '/:name',
    authMiddleware,
    superAdminOnly,
    validateName,
    asyncHandler(providerController.removeProvider.bind(providerController))
  );

  // Test provider connection
  router.post(
    '/:name/test',
    authMiddleware,
    requireEmailPermission('read'),
    validateName,
    asyncHandler(providerController.testProvider.bind(providerController))
  );

  // Get provider statistics
  router.get(
    '/:name/stats',
    authMiddleware,
    requireEmailPermission('read'),
    validateName,
    asyncHandler(providerController.getProviderStats.bind(providerController))
  );

  // Get provider capabilities
  router.get(
    '/:name/capabilities',
    authMiddleware,
    requireEmailPermission('read'),
    validateName,
    asyncHandler(providerController.getProviderCapabilities.bind(providerController))
  );

  // Health check all providers
  router.get(
    '/health/check',
    authMiddleware,
    requireEmailPermission('read'),
    asyncHandler(providerController.healthCheckProviders.bind(providerController))
  );

  // Get provider statistics summary
  router.get(
    '/stats/summary',
    authMiddleware,
    requireEmailPermission('read'),
    asyncHandler(providerController.getProviderStatsSummary.bind(providerController))
  );

  // Update provider rate limits (admin only)
  router.put(
    '/:id/rate-limits',
    authMiddleware,
    adminOnly,
    providerRateLimit,
    validateId,
    asyncHandler(providerController.updateProviderRateLimits.bind(providerController))
  );

  // Get provider health status
  router.get(
    '/:name/health',
    authMiddleware,
    requireEmailPermission('read'),
    validateName,
    asyncHandler(providerController.getProviderHealthStatus.bind(providerController))
  );

  return router;
}
