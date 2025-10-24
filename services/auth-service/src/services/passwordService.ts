/**
 * PasswordService - Password hashing, verification, and strength validation
 */

import bcrypt from 'bcryptjs';
import { tokenService } from './tokenService';
import { authModel } from '../models/authModel';

export interface PasswordValidationResult {
  isValid: boolean;
  errors: string[];
}

export interface PasswordHistory {
  passwordHash: string;
  createdAt: Date;
}

export class PasswordService {
  private readonly saltRounds: number;

  constructor() {
    this.saltRounds = parseInt(process.env.PASSWORD_SALT_ROUNDS || '12');
  }

  /**
   * Hash password with bcrypt
   */
  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, this.saltRounds);
  }

  /**
   * Verify password against hash
   */
  async verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  /**
   * Validate password strength
   */
  validatePasswordStrength(password: string): PasswordValidationResult {
    const errors: string[] = [];

    // Minimum length
    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }

    // Maximum length
    if (password.length > 128) {
      errors.push('Password must be no more than 128 characters long');
    }

    // Check for uppercase letter
    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }

    // Check for lowercase letter
    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }

    // Check for number
    if (!/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    }

    // Check for special character
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }

    // Check for common passwords
    const commonPasswords = [
      'password', '123456', '123456789', 'qwerty', 'abc123',
      'password123', 'admin', 'letmein', 'welcome', 'monkey'
    ];

    if (commonPasswords.some(common => password.toLowerCase().includes(common))) {
      errors.push('Password contains common words or patterns');
    }

    // Check for repeated characters
    if (/(.)\1{2,}/.test(password)) {
      errors.push('Password cannot contain more than 2 consecutive identical characters');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Generate password reset token
   */
  async generatePasswordResetToken(userId: string): Promise<string> {
    return tokenService.generatePasswordResetToken(userId);
  }

  /**
   * Verify password reset token
   */
  async verifyPasswordResetToken(token: string): Promise<{ userId: string } | null> {
    return tokenService.verifyPasswordResetToken(token);
  }

  /**
   * Reset password with token
   */
  async resetPasswordWithToken(
    token: string,
    newPassword: string
  ): Promise<{ success: boolean; message: string }> {
    try {
      // Validate new password strength
      const validation = this.validatePasswordStrength(newPassword);
      if (!validation.isValid) {
        return {
          success: false,
          message: `Password validation failed: ${validation.errors.join(', ')}`,
        };
      }

      // Verify token
      const tokenData = await this.verifyPasswordResetToken(token);
      if (!tokenData) {
        return {
          success: false,
          message: 'Invalid or expired reset token',
        };
      }

      // Check if user exists and is active
      const user = await authModel.findUserById(tokenData.userId);
      if (!user || !user.isActive) {
        return {
          success: false,
          message: 'User not found or inactive',
        };
      }

      // Hash new password
      const passwordHash = await this.hashPassword(newPassword);

      // Update user password
      await authModel.updateUser(user.id, {
        passwordHash,
        loginAttempts: 0,
        lockedUntil: null,
      });

      // Revoke the reset token
      await authModel.revokeTokenByValue(token);

      return {
        success: true,
        message: 'Password reset successfully',
      };
    } catch (error) {
      console.error('Password reset failed:', error);
      return {
        success: false,
        message: 'Password reset failed due to server error',
      };
    }
  }

  /**
   * Change password (for authenticated users)
   */
  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ): Promise<{ success: boolean; message: string }> {
    try {
      // Get user
      const user = await authModel.findUserById(userId);
      if (!user) {
        return {
          success: false,
          message: 'User not found',
        };
      }

      // Verify current password
      const isCurrentPasswordValid = await this.verifyPassword(currentPassword, user.passwordHash);
      if (!isCurrentPasswordValid) {
        return {
          success: false,
          message: 'Current password is incorrect',
        };
      }

      // Validate new password strength
      const validation = this.validatePasswordStrength(newPassword);
      if (!validation.isValid) {
        return {
          success: false,
          message: `Password validation failed: ${validation.errors.join(', ')}`,
        };
      }

      // Check if new password is different from current
      const isSamePassword = await this.verifyPassword(newPassword, user.passwordHash);
      if (isSamePassword) {
        return {
          success: false,
          message: 'New password must be different from current password',
        };
      }

      // Hash new password
      const passwordHash = await this.hashPassword(newPassword);

      // Update user password
      await authModel.updateUser(userId, {
        passwordHash,
        loginAttempts: 0,
        lockedUntil: null,
      });

      return {
        success: true,
        message: 'Password changed successfully',
      };
    } catch (error) {
      console.error('Password change failed:', error);
      return {
        success: false,
        message: 'Password change failed due to server error',
      };
    }
  }

  /**
   * Generate random password
   */
  generateRandomPassword(length: number = 12): string {
    const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let password = '';

    // Ensure at least one character from each required type
    password += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)]; // Uppercase
    password += 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)]; // Lowercase
    password += '0123456789'[Math.floor(Math.random() * 10)]; // Number
    password += '!@#$%^&*'[Math.floor(Math.random() * 8)]; // Special character

    // Fill the rest with random characters
    for (let i = password.length; i < length; i++) {
      password += charset[Math.floor(Math.random() * charset.length)];
    }

    // Shuffle the password
    return password.split('').sort(() => Math.random() - 0.5).join('');
  }

  /**
   * Check password strength score
   */
  getPasswordStrengthScore(password: string): number {
    let score = 0;

    // Length score
    if (password.length >= 8) score += 1;
    if (password.length >= 12) score += 1;
    if (password.length >= 16) score += 1;

    // Character variety score
    if (/[a-z]/.test(password)) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/\d/.test(password)) score += 1;
    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) score += 1;

    // Bonus for length
    if (password.length >= 20) score += 1;

    return Math.min(score, 10); // Max score of 10
  }

  /**
   * Get password strength description
   */
  getPasswordStrengthDescription(score: number): string {
    if (score <= 2) return 'Very Weak';
    if (score <= 4) return 'Weak';
    if (score <= 6) return 'Fair';
    if (score <= 8) return 'Good';
    return 'Strong';
  }
}

// Create and export instance
export const passwordService = new PasswordService();
