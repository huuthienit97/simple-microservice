/**
 * Password management routes
 */

import { Router } from 'express';
import { PasswordController } from '../controllers/passwordController';
import { authenticateToken, requireAuth } from '../middleware/authMiddleware';
import { passwordResetRateLimit, emailRateLimit } from '../middleware/rateLimitMiddleware';
import { validate, validateQuery } from '../middleware/validation';
import { 
  changePasswordSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
  resendVerificationSchema,
  passwordStrengthSchema,
  generatePasswordSchema
} from '../middleware/validation';

export function createPasswordRoutes(passwordController: PasswordController): Router {
  const router = Router();

  // POST /api/auth/change-password
  router.post('/change-password',
    authenticateToken,
    requireAuth,
    validate(changePasswordSchema),
    (req, res) => passwordController.changePassword(req, res)
  );

  // POST /api/auth/forgot-password
  router.post('/forgot-password',
    passwordResetRateLimit,
    emailRateLimit,
    validate(forgotPasswordSchema),
    (req: any, res: any) => passwordController.forgotPassword(req, res)
  );

  // POST /api/auth/reset-password
  router.post('/reset-password',
    validate(resetPasswordSchema),
    (req, res) => passwordController.resetPassword(req, res)
  );

  // POST /api/auth/verify-email
  router.post('/verify-email',
    validate(verifyEmailSchema),
    (req, res) => passwordController.verifyEmail(req, res)
  );

  // POST /api/auth/resend-verification
  router.post('/resend-verification',
    emailRateLimit,
    validate(resendVerificationSchema),
    (req: any, res: any) => passwordController.resendVerification(req, res)
  );

  // GET /api/auth/password-strength
  router.get('/password-strength',
    validateQuery(passwordStrengthSchema),
    (req, res) => passwordController.checkPasswordStrength(req, res)
  );

  // POST /api/auth/generate-password
  router.post('/generate-password',
    validate(generatePasswordSchema),
    (req, res) => passwordController.generatePassword(req, res)
  );

  return router;
}
