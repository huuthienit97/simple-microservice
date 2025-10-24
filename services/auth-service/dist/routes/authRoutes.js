"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAuthRoutes = createAuthRoutes;
const express_1 = require("express");
const authMiddleware_1 = require("../middleware/authMiddleware");
const rateLimitMiddleware_1 = require("../middleware/rateLimitMiddleware");
const validation_1 = require("../middleware/validation");
const validation_2 = require("../middleware/validation");
function createAuthRoutes(authController) {
    const router = (0, express_1.Router)();
    router.post('/login', rateLimitMiddleware_1.loginRateLimit, (0, validation_1.validate)(validation_2.loginSchema), (req, res) => authController.login(req, res));
    router.post('/register', (0, validation_1.validate)(validation_2.registerSchema), (req, res) => authController.register(req, res));
    router.post('/refresh', rateLimitMiddleware_1.tokenRefreshRateLimit, (0, validation_1.validate)(validation_2.refreshTokenSchema), (req, res) => authController.refreshToken(req, res));
    router.post('/logout', authMiddleware_1.authenticateToken, (req, res) => authController.logout(req, res));
    router.post('/verify', (req, res) => authController.verifyToken(req, res));
    router.get('/me', authMiddleware_1.authenticateToken, authMiddleware_1.requireAuth, (req, res) => authController.getCurrentUser(req, res));
    router.put('/me', authMiddleware_1.authenticateToken, authMiddleware_1.requireAuth, (req, res) => authController.updateCurrentUser(req, res));
    router.post('/check-permission', authMiddleware_1.authenticateToken, authMiddleware_1.requireAuth, (0, validation_1.validate)(validation_2.checkPermissionSchema), (req, res) => authController.checkPermission(req, res));
    return router;
}
//# sourceMappingURL=authRoutes.js.map