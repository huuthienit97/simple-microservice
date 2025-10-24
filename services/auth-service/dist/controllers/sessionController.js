"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionController = void 0;
const sessionService_1 = require("../services/sessionService");
class SessionController {
    async getSessions(req, res) {
        try {
            const userId = req.user?.id;
            if (!userId) {
                res.status(401).json({
                    success: false,
                    message: 'User not authenticated.',
                });
                return;
            }
            const sessions = await sessionService_1.sessionService.getActiveSessions(userId);
            res.status(200).json({
                success: true,
                message: 'Sessions retrieved successfully.',
                data: sessions,
            });
        }
        catch (error) {
            console.error('Get sessions controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
    async revokeSession(req, res) {
        try {
            const { id } = req.params;
            const userId = req.user?.id;
            if (!userId) {
                res.status(401).json({
                    success: false,
                    message: 'User not authenticated.',
                });
                return;
            }
            if (!id) {
                res.status(400).json({
                    success: false,
                    message: 'Session ID is required.',
                });
                return;
            }
            const session = await sessionService_1.sessionService.revokeSession(id);
            res.status(200).json({
                success: true,
                message: 'Session revoked successfully.',
                data: session,
            });
        }
        catch (error) {
            console.error('Revoke session controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
    async revokeAllSessions(req, res) {
        try {
            const userId = req.user?.id;
            if (!userId) {
                res.status(401).json({
                    success: false,
                    message: 'User not authenticated.',
                });
                return;
            }
            const result = await sessionService_1.sessionService.revokeAllUserSessions(userId);
            res.status(200).json({
                success: true,
                message: 'All sessions revoked successfully.',
                data: {
                    revokedCount: result.count,
                },
            });
        }
        catch (error) {
            console.error('Revoke all sessions controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
    async getSessionStats(req, res) {
        try {
            const userId = req.user?.id;
            if (!userId) {
                res.status(401).json({
                    success: false,
                    message: 'User not authenticated.',
                });
                return;
            }
            const stats = await sessionService_1.sessionService.getSessionStats(userId);
            res.status(200).json({
                success: true,
                message: 'Session statistics retrieved successfully.',
                data: stats,
            });
        }
        catch (error) {
            console.error('Get session stats controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
    async cleanupSessions(req, res) {
        try {
            const userId = req.user?.id;
            if (!userId) {
                res.status(401).json({
                    success: false,
                    message: 'User not authenticated.',
                });
                return;
            }
            const result = await sessionService_1.sessionService.cleanupExpiredSessions();
            res.status(200).json({
                success: true,
                message: 'Expired sessions cleaned up successfully.',
                data: {
                    cleanedCount: result,
                },
            });
        }
        catch (error) {
            console.error('Cleanup sessions controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
}
exports.SessionController = SessionController;
//# sourceMappingURL=sessionController.js.map