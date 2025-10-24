/**
 * SessionController - Session management endpoints
 */

import { Request, Response } from 'express';
import { sessionService } from '../services/sessionService';

export class SessionController {
  /**
   * GET /api/auth/sessions
   */
  async getSessions(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'User not authenticated.',
        });
        return;
      }

      const sessions = await sessionService.getActiveSessions(userId);

      res.status(200).json({
        success: true,
        message: 'Sessions retrieved successfully.',
        data: sessions,
      });
    } catch (error) {
      console.error('Get sessions controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }

  /**
   * DELETE /api/auth/sessions/:id
   */
  async revokeSession(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;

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

      const session = await sessionService.revokeSession(id);

      res.status(200).json({
        success: true,
        message: 'Session revoked successfully.',
        data: session,
      });
    } catch (error) {
      console.error('Revoke session controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }

  /**
   * DELETE /api/auth/sessions
   */
  async revokeAllSessions(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'User not authenticated.',
        });
        return;
      }

      const result = await sessionService.revokeAllUserSessions(userId);

      res.status(200).json({
        success: true,
        message: 'All sessions revoked successfully.',
        data: {
          revokedCount: result.count,
        },
      });
    } catch (error) {
      console.error('Revoke all sessions controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }

  /**
   * GET /api/auth/sessions/stats
   */
  async getSessionStats(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'User not authenticated.',
        });
        return;
      }

      const stats = await sessionService.getSessionStats(userId);

      res.status(200).json({
        success: true,
        message: 'Session statistics retrieved successfully.',
        data: stats,
      });
    } catch (error) {
      console.error('Get session stats controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }

  /**
   * POST /api/auth/sessions/cleanup
   */
  async cleanupSessions(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'User not authenticated.',
        });
        return;
      }

      const result = await sessionService.cleanupExpiredSessions();

      res.status(200).json({
        success: true,
        message: 'Expired sessions cleaned up successfully.',
        data: {
          cleanedCount: result,
        },
      });
    } catch (error) {
      console.error('Cleanup sessions controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }
}
