"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createSessionRoutes = createSessionRoutes;
const express_1 = require("express");
const authMiddleware_1 = require("../middleware/authMiddleware");
const validation_1 = require("../middleware/validation");
const validation_2 = require("../middleware/validation");
function createSessionRoutes(sessionController) {
    const router = (0, express_1.Router)();
    router.use(authMiddleware_1.authenticateToken);
    router.use(authMiddleware_1.requireAuth);
    router.get('/sessions', (req, res) => sessionController.getSessions(req, res));
    router.delete('/sessions/:id', (0, validation_1.validateParams)(validation_2.sessionIdSchema), (req, res) => sessionController.revokeSession(req, res));
    router.delete('/sessions', (req, res) => sessionController.revokeAllSessions(req, res));
    router.get('/sessions/stats', (req, res) => sessionController.getSessionStats(req, res));
    router.post('/sessions/cleanup', (req, res) => sessionController.cleanupSessions(req, res));
    return router;
}
//# sourceMappingURL=sessionRoutes.js.map