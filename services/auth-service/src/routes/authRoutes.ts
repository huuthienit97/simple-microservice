/**
 * Authentication routes
 */

import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { authenticateToken, requireAuth } from '../middleware/authMiddleware';
import { loginRateLimit, tokenRefreshRateLimit } from '../middleware/rateLimitMiddleware';
import { validate } from '../middleware/validation';
import { 
  loginSchema, 
  registerSchema, 
  refreshTokenSchema, 
  checkPermissionSchema 
} from '../middleware/validation';

export function createAuthRoutes(authController: AuthController): Router {
  const router = Router();

  // POST /api/auth/login
  router.post('/login', 
    loginRateLimit,
    validate(loginSchema),
    (req, res) => authController.login(req, res)
  );

  // POST /api/auth/register
  router.post('/register',
    validate(registerSchema),
    (req, res) => authController.register(req, res)
  );

  // POST /api/auth/refresh
  router.post('/refresh',
    tokenRefreshRateLimit,
    validate(refreshTokenSchema),
    (req, res) => authController.refreshToken(req, res)
  );

  // POST /api/auth/logout
  router.post('/logout',
    authenticateToken,
    (req, res) => authController.logout(req, res)
  );

  // POST /api/auth/verify
  router.post('/verify',
    (req, res) => authController.verifyToken(req, res)
  );

  // GET /api/auth/me
  router.get('/me',
    authenticateToken,
    requireAuth,
    (req, res) => authController.getCurrentUser(req, res)
  );

  // PUT /api/auth/me
  router.put('/me',
    authenticateToken,
    requireAuth,
    (req, res) => authController.updateCurrentUser(req, res)
  );

  // POST /api/auth/check-permission
  router.post('/check-permission',
    authenticateToken,
    requireAuth,
    validate(checkPermissionSchema),
    (req, res) => authController.checkPermission(req, res)
  );

  return router;
}
