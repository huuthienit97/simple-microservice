/**
 * Template Routes
 */

import { Router } from 'express';
import { TemplateController } from '../controllers/templateController';
import { TemplateService } from '../services/templateService';
import { TemplateModel } from '../models/templateModel';
import { authMiddleware, requireEmailPermission, adminOnly } from '../middleware/authMiddleware';
import { templateRateLimit, apiRateLimit } from '../middleware/rateLimitMiddleware';
import {
  validateTemplate,
  validateTemplateUpdate,
  validateId,
  validateName,
  validateTemplateTest,
  validateTemplateSyntax,
  validatePagination,
  validateSearch
} from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';

export function createTemplateRoutes(
  templateService: TemplateService,
  templateModel: TemplateModel
): Router {
  const router = Router();
  const templateController = new TemplateController(templateService, templateModel);

  // Apply rate limiting to all routes
  router.use(apiRateLimit);

  // List all templates
  router.get(
    '/',
    authMiddleware,
    requireEmailPermission('read'),
    templateRateLimit,
    validatePagination,
    asyncHandler(templateController.listTemplates.bind(templateController))
  );

  // Get template by ID
  router.get(
    '/:id',
    authMiddleware,
    requireEmailPermission('read'),
    validateId,
    asyncHandler(templateController.getTemplate.bind(templateController))
  );

  // Get template by name
  router.get(
    '/name/:name',
    authMiddleware,
    requireEmailPermission('read'),
    validateName,
    asyncHandler(templateController.getTemplateByName.bind(templateController))
  );

  // Create new template
  router.post(
    '/',
    authMiddleware,
    requireEmailPermission('write'),
    templateRateLimit,
    validateTemplate,
    asyncHandler(templateController.createTemplate.bind(templateController))
  );

  // Update template
  router.put(
    '/:id',
    authMiddleware,
    requireEmailPermission('write'),
    templateRateLimit,
    validateTemplateUpdate,
    asyncHandler(templateController.updateTemplate.bind(templateController))
  );

  // Delete template
  router.delete(
    '/:id',
    authMiddleware,
    requireEmailPermission('delete'),
    validateId,
    asyncHandler(templateController.deleteTemplate.bind(templateController))
  );

  // Test template rendering
  router.post(
    '/:id/test',
    authMiddleware,
    requireEmailPermission('read'),
    templateRateLimit,
    validateTemplateTest,
    asyncHandler(templateController.testTemplate.bind(templateController))
  );

  // Validate template syntax
  router.post(
    '/validate',
    authMiddleware,
    requireEmailPermission('read'),
    templateRateLimit,
    validateTemplateSyntax,
    asyncHandler(templateController.validateTemplate.bind(templateController))
  );

  // Activate template
  router.put(
    '/:id/activate',
    authMiddleware,
    requireEmailPermission('write'),
    validateId,
    asyncHandler(templateController.activateTemplate.bind(templateController))
  );

  // Deactivate template
  router.put(
    '/:id/deactivate',
    authMiddleware,
    requireEmailPermission('write'),
    validateId,
    asyncHandler(templateController.deactivateTemplate.bind(templateController))
  );

  // Clone template
  router.post(
    '/:id/clone',
    authMiddleware,
    requireEmailPermission('write'),
    templateRateLimit,
    validateId,
    asyncHandler(templateController.cloneTemplate.bind(templateController))
  );

  // Get template statistics
  router.get(
    '/stats/overview',
    authMiddleware,
    requireEmailPermission('read'),
    asyncHandler(templateController.getTemplateStats.bind(templateController))
  );

  // Get templates by category
  router.get(
    '/category/:category',
    authMiddleware,
    requireEmailPermission('read'),
    validateName,
    asyncHandler(templateController.getTemplatesByCategory.bind(templateController))
  );

  // Search templates
  router.get(
    '/search/query',
    authMiddleware,
    requireEmailPermission('read'),
    validateSearch,
    asyncHandler(templateController.searchTemplates.bind(templateController))
  );

  // Admin endpoints
  router.get(
    '/admin/stats',
    authMiddleware,
    adminOnly,
    asyncHandler(templateController.getTemplateStats.bind(templateController))
  );

  return router;
}
