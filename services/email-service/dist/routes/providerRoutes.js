"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createProviderRoutes = createProviderRoutes;
const express_1 = require("express");
const providerController_1 = require("../controllers/providerController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const rateLimitMiddleware_1 = require("../middleware/rateLimitMiddleware");
const validation_1 = require("../middleware/validation");
const errorHandler_1 = require("../middleware/errorHandler");
function createProviderRoutes(providerService, providerModel) {
    const router = (0, express_1.Router)();
    const providerController = new providerController_1.ProviderController(providerService, providerModel);
    router.use(rateLimitMiddleware_1.apiRateLimit);
    router.get('/', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('read'), (0, errorHandler_1.asyncHandler)(providerController.listProviders.bind(providerController)));
    router.get('/active', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('read'), (0, errorHandler_1.asyncHandler)(providerController.getActiveProvider.bind(providerController)));
    router.get('/:name', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('read'), validation_1.validateName, (0, errorHandler_1.asyncHandler)(providerController.getProvider.bind(providerController)));
    router.post('/', authMiddleware_1.authMiddleware, authMiddleware_1.superAdminOnly, rateLimitMiddleware_1.providerRateLimit, validation_1.validateProvider, (0, errorHandler_1.asyncHandler)(providerController.addProvider.bind(providerController)));
    router.put('/:name/config', authMiddleware_1.authMiddleware, authMiddleware_1.adminOnly, rateLimitMiddleware_1.providerRateLimit, validation_1.validateProviderConfig, (0, errorHandler_1.asyncHandler)(providerController.updateProvider.bind(providerController)));
    router.put('/:name/activate', authMiddleware_1.authMiddleware, authMiddleware_1.adminOnly, validation_1.validateName, (0, errorHandler_1.asyncHandler)(providerController.activateProvider.bind(providerController)));
    router.delete('/:name', authMiddleware_1.authMiddleware, authMiddleware_1.superAdminOnly, validation_1.validateName, (0, errorHandler_1.asyncHandler)(providerController.removeProvider.bind(providerController)));
    router.post('/:name/test', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('read'), validation_1.validateName, (0, errorHandler_1.asyncHandler)(providerController.testProvider.bind(providerController)));
    router.get('/:name/stats', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('read'), validation_1.validateName, (0, errorHandler_1.asyncHandler)(providerController.getProviderStats.bind(providerController)));
    router.get('/:name/capabilities', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('read'), validation_1.validateName, (0, errorHandler_1.asyncHandler)(providerController.getProviderCapabilities.bind(providerController)));
    router.get('/health/check', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('read'), (0, errorHandler_1.asyncHandler)(providerController.healthCheckProviders.bind(providerController)));
    router.get('/stats/summary', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('read'), (0, errorHandler_1.asyncHandler)(providerController.getProviderStatsSummary.bind(providerController)));
    router.put('/:id/rate-limits', authMiddleware_1.authMiddleware, authMiddleware_1.adminOnly, rateLimitMiddleware_1.providerRateLimit, validation_1.validateId, (0, errorHandler_1.asyncHandler)(providerController.updateProviderRateLimits.bind(providerController)));
    router.get('/:name/health', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('read'), validation_1.validateName, (0, errorHandler_1.asyncHandler)(providerController.getProviderHealthStatus.bind(providerController)));
    return router;
}
//# sourceMappingURL=providerRoutes.js.map