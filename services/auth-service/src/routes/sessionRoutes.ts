/**
 * Session management routes
 */

import { Router } from 'express';
import { SessionController } from '../controllers/sessionController';
import { authenticateToken, requireAuth } from '../middleware/authMiddleware';
import { validateParams } from '../middleware/validation';
import { sessionIdSchema } from '../middleware/validation';

export function createSessionRoutes(sessionController: SessionController): Router {
  const router = Router();

  // Apply authentication to all session routes
  router.use(authenticateToken);
  router.use(requireAuth);

  // GET /api/auth/sessions
  router.get('/sessions',
    (req, res) => sessionController.getSessions(req, res)
  );

  // DELETE /api/auth/sessions/:id
  router.delete('/sessions/:id',
    validateParams(sessionIdSchema),
    (req, res) => sessionController.revokeSession(req, res)
  );

  // DELETE /api/auth/sessions
  router.delete('/sessions',
    (req, res) => sessionController.revokeAllSessions(req, res)
  );

  // GET /api/auth/sessions/stats
  router.get('/sessions/stats',
    (req, res) => sessionController.getSessionStats(req, res)
  );

  // POST /api/auth/sessions/cleanup
  router.post('/sessions/cleanup',
    (req, res) => sessionController.cleanupSessions(req, res)
  );

  return router;
}
