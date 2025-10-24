"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createEmailRoutes = createEmailRoutes;
const express_1 = require("express");
const emailController_1 = require("../controllers/emailController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const rateLimitMiddleware_1 = require("../middleware/rateLimitMiddleware");
const validation_1 = require("../middleware/validation");
const errorHandler_1 = require("../middleware/errorHandler");
function createEmailRoutes(emailModel, templateService, providerService, rateLimitService) {
    const router = (0, express_1.Router)();
    const emailController = new emailController_1.EmailController(emailModel, templateService, providerService, rateLimitService);
    router.use(rateLimitMiddleware_1.apiRateLimit);
    router.post('/send', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('write'), rateLimitMiddleware_1.emailRateLimit, (0, rateLimitMiddleware_1.emailAddressRateLimit)(rateLimitService), validation_1.validateEmail, (0, errorHandler_1.asyncHandler)(emailController.sendEmail.bind(emailController)));
    router.post('/send-bulk', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('write'), rateLimitMiddleware_1.bulkEmailRateLimit, validation_1.validateBulkEmail, (0, errorHandler_1.asyncHandler)(emailController.sendBulkEmail.bind(emailController)));
    router.post('/send-template', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('write'), rateLimitMiddleware_1.emailRateLimit, (0, rateLimitMiddleware_1.emailAddressRateLimit)(rateLimitService), validation_1.validateEmail, (0, errorHandler_1.asyncHandler)(emailController.sendTemplateEmail.bind(emailController)));
    router.post('/schedule', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('write'), rateLimitMiddleware_1.emailRateLimit, validation_1.validateScheduleEmail, (0, errorHandler_1.asyncHandler)(emailController.scheduleEmail.bind(emailController)));
    router.get('/status/:id', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('read'), validation_1.validateId, (0, errorHandler_1.asyncHandler)(emailController.getEmailStatus.bind(emailController)));
    router.delete('/:id', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('write'), validation_1.validateCancelEmail, (0, errorHandler_1.asyncHandler)(emailController.cancelEmail.bind(emailController)));
    router.post('/:id/retry', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('write'), validation_1.validateRetryEmail, (0, errorHandler_1.asyncHandler)(emailController.retryEmail.bind(emailController)));
    router.get('/stats/delivery', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('read'), validation_1.validateDateRange, (0, errorHandler_1.asyncHandler)(emailController.getDeliveryStats.bind(emailController)));
    router.get('/stats/queue', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('read'), (0, errorHandler_1.asyncHandler)(emailController.getQueueStats.bind(emailController)));
    router.post('/cleanup', authMiddleware_1.authMiddleware, (0, authMiddleware_1.requireEmailPermission)('manage'), (0, errorHandler_1.asyncHandler)(emailController.cleanupOldRecords.bind(emailController)));
    router.post('/service/send', authMiddleware_1.serviceAuthMiddleware, rateLimitMiddleware_1.emailRateLimit, (0, rateLimitMiddleware_1.emailAddressRateLimit)(rateLimitService), validation_1.validateEmail, (0, errorHandler_1.asyncHandler)(emailController.sendEmail.bind(emailController)));
    router.post('/service/send-template', authMiddleware_1.serviceAuthMiddleware, rateLimitMiddleware_1.emailRateLimit, (0, rateLimitMiddleware_1.emailAddressRateLimit)(rateLimitService), validation_1.validateEmail, (0, errorHandler_1.asyncHandler)(emailController.sendTemplateEmail.bind(emailController)));
    router.post('/service/schedule', authMiddleware_1.serviceAuthMiddleware, rateLimitMiddleware_1.emailRateLimit, validation_1.validateScheduleEmail, (0, errorHandler_1.asyncHandler)(emailController.scheduleEmail.bind(emailController)));
    router.get('/service/status/:id', authMiddleware_1.serviceAuthMiddleware, validation_1.validateId, (0, errorHandler_1.asyncHandler)(emailController.getEmailStatus.bind(emailController)));
    router.post('/service/:id/retry', authMiddleware_1.serviceAuthMiddleware, validation_1.validateRetryEmail, (0, errorHandler_1.asyncHandler)(emailController.retryEmail.bind(emailController)));
    return router;
}
//# sourceMappingURL=emailRoutes.js.map