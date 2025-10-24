"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createTemplateRoutes = createTemplateRoutes;
const express_1 = require("express");
const templateController_1 = require("../controllers/templateController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const rateLimitMiddleware_1 = require("../middleware/rateLimitMiddleware");
const validation_1 = require("../middleware/validation");
const errorHandler_1 = require("../middleware/errorHandler");
function createTemplateRoutes(templateService, templateModel) {
    const router = (0, express_1.Router)();
    const templateController = new templateController_1.TemplateController(templateService, templateModel);
    router.use(rateLimitMiddleware_1.apiRateLimit);
    router.get('/', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('read'), rateLimitMiddleware_1.templateRateLimit, validation_1.validatePagination, (0, errorHandler_1.asyncHandler)(templateController.listTemplates.bind(templateController)));
    router.get('/:id', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('read'), validation_1.validateId, (0, errorHandler_1.asyncHandler)(templateController.getTemplate.bind(templateController)));
    router.get('/name/:name', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('read'), validation_1.validateName, (0, errorHandler_1.asyncHandler)(templateController.getTemplateByName.bind(templateController)));
    router.post('/', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('write'), rateLimitMiddleware_1.templateRateLimit, validation_1.validateTemplate, (0, errorHandler_1.asyncHandler)(templateController.createTemplate.bind(templateController)));
    router.put('/:id', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('write'), rateLimitMiddleware_1.templateRateLimit, validation_1.validateTemplateUpdate, (0, errorHandler_1.asyncHandler)(templateController.updateTemplate.bind(templateController)));
    router.delete('/:id', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('delete'), validation_1.validateId, (0, errorHandler_1.asyncHandler)(templateController.deleteTemplate.bind(templateController)));
    router.post('/:id/test', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('read'), rateLimitMiddleware_1.templateRateLimit, validation_1.validateTemplateTest, (0, errorHandler_1.asyncHandler)(templateController.testTemplate.bind(templateController)));
    router.post('/validate', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('read'), rateLimitMiddleware_1.templateRateLimit, validation_1.validateTemplateSyntax, (0, errorHandler_1.asyncHandler)(templateController.validateTemplate.bind(templateController)));
    router.put('/:id/activate', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('write'), validation_1.validateId, (0, errorHandler_1.asyncHandler)(templateController.activateTemplate.bind(templateController)));
    router.put('/:id/deactivate', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('write'), validation_1.validateId, (0, errorHandler_1.asyncHandler)(templateController.deactivateTemplate.bind(templateController)));
    router.post('/:id/clone', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('write'), rateLimitMiddleware_1.templateRateLimit, validation_1.validateId, (0, errorHandler_1.asyncHandler)(templateController.cloneTemplate.bind(templateController)));
    router.get('/stats/overview', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('read'), (0, errorHandler_1.asyncHandler)(templateController.getTemplateStats.bind(templateController)));
    router.get('/category/:category', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('read'), validation_1.validateName, (0, errorHandler_1.asyncHandler)(templateController.getTemplatesByCategory.bind(templateController)));
    router.get('/search/query', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('read'), validation_1.validateSearch, (0, errorHandler_1.asyncHandler)(templateController.searchTemplates.bind(templateController)));
    router.get('/admin/stats', authMiddleware_1.authMiddleware, authMiddleware_1.adminOnly, (0, errorHandler_1.asyncHandler)(templateController.getTemplateStats.bind(templateController)));
    return router;
}
//# sourceMappingURL=templateRoutes.js.map