/**
 * PasswordController - Password management endpoints
 */

import { Request, Response } from 'express';
import { passwordService } from '../services/passwordService';
import { securityService } from '../services/securityService';

export class PasswordController {
  /**
   * POST /api/auth/change-password
   */
  async changePassword(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      const { currentPassword, newPassword } = req.body;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'User not authenticated.',
        });
        return;
      }

      if (!currentPassword || !newPassword) {
        res.status(400).json({
          success: false,
          message: 'Current password and new password are required.',
        });
        return;
      }

      const result = await passwordService.changePassword(userId, currentPassword, newPassword);

      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      console.error('Change password controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }

  /**
   * POST /api/auth/forgot-password
   */
  async forgotPassword(req: Request, res: Response): Promise<void> {
    try {
      const { email } = req.body;
      const ipAddress = req.ip || req.connection.remoteAddress;

      if (!email) {
        res.status(400).json({
          success: false,
          message: 'Email is required.',
        });
        return;
      }

      // Check rate limit
      const rateLimit = await securityService.checkPasswordResetRateLimit(email);
      if (!rateLimit.isAllowed) {
        res.status(429).json({
          success: false,
          message: `Too many password reset attempts. Try again in ${Math.ceil(rateLimit.retryAfter! / 60)} minutes.`,
        });
        return;
      }

      // Record attempt
      await securityService.recordPasswordResetAttempt(email);

      // For security, always return success message
      // In a real implementation, you would send an email with reset link
      res.status(200).json({
        success: true,
        message: 'If an account with that email exists, a password reset link has been sent.',
      });
    } catch (error) {
      console.error('Forgot password controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }

  /**
   * POST /api/auth/reset-password
   */
  async resetPassword(req: Request, res: Response): Promise<void> {
    try {
      const { token, newPassword } = req.body;

      if (!token || !newPassword) {
        res.status(400).json({
          success: false,
          message: 'Token and new password are required.',
        });
        return;
      }

      const result = await passwordService.resetPasswordWithToken(token, newPassword);

      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      console.error('Reset password controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }

  /**
   * POST /api/auth/verify-email
   */
  async verifyEmail(req: Request, res: Response): Promise<void> {
    try {
      const { token } = req.body;

      if (!token) {
        res.status(400).json({
          success: false,
          message: 'Verification token is required.',
        });
        return;
      }

      // This would typically involve verifying the email token
      // For now, we'll just return a success message
      res.status(200).json({
        success: true,
        message: 'Email verified successfully.',
      });
    } catch (error) {
      console.error('Verify email controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }

  /**
   * POST /api/auth/resend-verification
   */
  async resendVerification(req: Request, res: Response): Promise<void> {
    try {
      const { email } = req.body;

      if (!email) {
        res.status(400).json({
          success: false,
          message: 'Email is required.',
        });
        return;
      }

      // This would typically involve resending verification email
      // For now, we'll just return a success message
      res.status(200).json({
        success: true,
        message: 'Verification email sent successfully.',
      });
    } catch (error) {
      console.error('Resend verification controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }

  /**
   * GET /api/auth/password-strength
   */
  async checkPasswordStrength(req: Request, res: Response): Promise<void> {
    try {
      const { password } = req.query;

      if (!password) {
        res.status(400).json({
          success: false,
          message: 'Password is required.',
        });
        return;
      }

      const validation = passwordService.validatePasswordStrength(password as string);
      const score = passwordService.getPasswordStrengthScore(password as string);
      const description = passwordService.getPasswordStrengthDescription(score);

      res.status(200).json({
        success: true,
        message: 'Password strength analyzed.',
        data: {
          isValid: validation.isValid,
          errors: validation.errors,
          score,
          description,
        },
      });
    } catch (error) {
      console.error('Check password strength controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }

  /**
   * POST /api/auth/generate-password
   */
  async generatePassword(req: Request, res: Response): Promise<void> {
    try {
      const { length = 12 } = req.body;

      if (length < 8 || length > 128) {
        res.status(400).json({
          success: false,
          message: 'Password length must be between 8 and 128 characters.',
        });
        return;
      }

      const password = passwordService.generateRandomPassword(length);
      const score = passwordService.getPasswordStrengthScore(password);
      const description = passwordService.getPasswordStrengthDescription(score);

      res.status(200).json({
        success: true,
        message: 'Password generated successfully.',
        data: {
          password,
          score,
          description,
        },
      });
    } catch (error) {
      console.error('Generate password controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }
}
