"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createPasswordRoutes = createPasswordRoutes;
const express_1 = require("express");
const authMiddleware_1 = require("../middleware/authMiddleware");
const rateLimitMiddleware_1 = require("../middleware/rateLimitMiddleware");
const validation_1 = require("../middleware/validation");
const validation_2 = require("../middleware/validation");
function createPasswordRoutes(passwordController) {
    const router = (0, express_1.Router)();
    router.post('/change-password', authMiddleware_1.authenticateToken, authMiddleware_1.requireAuth, (0, validation_1.validate)(validation_2.changePasswordSchema), (req, res) => passwordController.changePassword(req, res));
    router.post('/forgot-password', rateLimitMiddleware_1.passwordResetRateLimit, rateLimitMiddleware_1.emailRateLimit, (0, validation_1.validate)(validation_2.forgotPasswordSchema), (req, res) => passwordController.forgotPassword(req, res));
    router.post('/reset-password', (0, validation_1.validate)(validation_2.resetPasswordSchema), (req, res) => passwordController.resetPassword(req, res));
    router.post('/verify-email', (0, validation_1.validate)(validation_2.verifyEmailSchema), (req, res) => passwordController.verifyEmail(req, res));
    router.post('/resend-verification', rateLimitMiddleware_1.emailRateLimit, (0, validation_1.validate)(validation_2.resendVerificationSchema), (req, res) => passwordController.resendVerification(req, res));
    router.get('/password-strength', (0, validation_1.validateQuery)(validation_2.passwordStrengthSchema), (req, res) => passwordController.checkPasswordStrength(req, res));
    router.post('/generate-password', (0, validation_1.validate)(validation_2.generatePasswordSchema), (req, res) => passwordController.generatePassword(req, res));
    return router;
}
//# sourceMappingURL=passwordRoutes.js.map