"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.passwordService = exports.PasswordService = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const tokenService_1 = require("./tokenService");
const authModel_1 = require("../models/authModel");
class PasswordService {
    constructor() {
        this.saltRounds = parseInt(process.env.PASSWORD_SALT_ROUNDS || '12');
    }
    async hashPassword(password) {
        return bcryptjs_1.default.hash(password, this.saltRounds);
    }
    async verifyPassword(password, hash) {
        return bcryptjs_1.default.compare(password, hash);
    }
    validatePasswordStrength(password) {
        const errors = [];
        if (password.length < 8) {
            errors.push('Password must be at least 8 characters long');
        }
        if (password.length > 128) {
            errors.push('Password must be no more than 128 characters long');
        }
        if (!/[A-Z]/.test(password)) {
            errors.push('Password must contain at least one uppercase letter');
        }
        if (!/[a-z]/.test(password)) {
            errors.push('Password must contain at least one lowercase letter');
        }
        if (!/\d/.test(password)) {
            errors.push('Password must contain at least one number');
        }
        if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
            errors.push('Password must contain at least one special character');
        }
        const commonPasswords = [
            'password', '123456', '123456789', 'qwerty', 'abc123',
            'password123', 'admin', 'letmein', 'welcome', 'monkey'
        ];
        if (commonPasswords.some(common => password.toLowerCase().includes(common))) {
            errors.push('Password contains common words or patterns');
        }
        if (/(.)\1{2,}/.test(password)) {
            errors.push('Password cannot contain more than 2 consecutive identical characters');
        }
        return {
            isValid: errors.length === 0,
            errors,
        };
    }
    async generatePasswordResetToken(userId) {
        return tokenService_1.tokenService.generatePasswordResetToken(userId);
    }
    async verifyPasswordResetToken(token) {
        return tokenService_1.tokenService.verifyPasswordResetToken(token);
    }
    async resetPasswordWithToken(token, newPassword) {
        try {
            const validation = this.validatePasswordStrength(newPassword);
            if (!validation.isValid) {
                return {
                    success: false,
                    message: `Password validation failed: ${validation.errors.join(', ')}`,
                };
            }
            const tokenData = await this.verifyPasswordResetToken(token);
            if (!tokenData) {
                return {
                    success: false,
                    message: 'Invalid or expired reset token',
                };
            }
            const user = await authModel_1.authModel.findUserById(tokenData.userId);
            if (!user || !user.isActive) {
                return {
                    success: false,
                    message: 'User not found or inactive',
                };
            }
            const passwordHash = await this.hashPassword(newPassword);
            await authModel_1.authModel.updateUser(user.id, {
                passwordHash,
                loginAttempts: 0,
                lockedUntil: null,
            });
            await authModel_1.authModel.revokeTokenByValue(token);
            return {
                success: true,
                message: 'Password reset successfully',
            };
        }
        catch (error) {
            console.error('Password reset failed:', error);
            return {
                success: false,
                message: 'Password reset failed due to server error',
            };
        }
    }
    async changePassword(userId, currentPassword, newPassword) {
        try {
            const user = await authModel_1.authModel.findUserById(userId);
            if (!user) {
                return {
                    success: false,
                    message: 'User not found',
                };
            }
            const isCurrentPasswordValid = await this.verifyPassword(currentPassword, user.passwordHash);
            if (!isCurrentPasswordValid) {
                return {
                    success: false,
                    message: 'Current password is incorrect',
                };
            }
            const validation = this.validatePasswordStrength(newPassword);
            if (!validation.isValid) {
                return {
                    success: false,
                    message: `Password validation failed: ${validation.errors.join(', ')}`,
                };
            }
            const isSamePassword = await this.verifyPassword(newPassword, user.passwordHash);
            if (isSamePassword) {
                return {
                    success: false,
                    message: 'New password must be different from current password',
                };
            }
            const passwordHash = await this.hashPassword(newPassword);
            await authModel_1.authModel.updateUser(userId, {
                passwordHash,
                loginAttempts: 0,
                lockedUntil: null,
            });
            return {
                success: true,
                message: 'Password changed successfully',
            };
        }
        catch (error) {
            console.error('Password change failed:', error);
            return {
                success: false,
                message: 'Password change failed due to server error',
            };
        }
    }
    generateRandomPassword(length = 12) {
        const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
        let password = '';
        password += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)];
        password += 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)];
        password += '0123456789'[Math.floor(Math.random() * 10)];
        password += '!@#$%^&*'[Math.floor(Math.random() * 8)];
        for (let i = password.length; i < length; i++) {
            password += charset[Math.floor(Math.random() * charset.length)];
        }
        return password.split('').sort(() => Math.random() - 0.5).join('');
    }
    getPasswordStrengthScore(password) {
        let score = 0;
        if (password.length >= 8)
            score += 1;
        if (password.length >= 12)
            score += 1;
        if (password.length >= 16)
            score += 1;
        if (/[a-z]/.test(password))
            score += 1;
        if (/[A-Z]/.test(password))
            score += 1;
        if (/\d/.test(password))
            score += 1;
        if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password))
            score += 1;
        if (password.length >= 20)
            score += 1;
        return Math.min(score, 10);
    }
    getPasswordStrengthDescription(score) {
        if (score <= 2)
            return 'Very Weak';
        if (score <= 4)
            return 'Weak';
        if (score <= 6)
            return 'Fair';
        if (score <= 8)
            return 'Good';
        return 'Strong';
    }
}
exports.PasswordService = PasswordService;
exports.passwordService = new PasswordService();
//# sourceMappingURL=passwordService.js.map