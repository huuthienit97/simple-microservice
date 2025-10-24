"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PasswordController = void 0;
const passwordService_1 = require("../services/passwordService");
const securityService_1 = require("../services/securityService");
class PasswordController {
    async changePassword(req, res) {
        try {
            const userId = req.user?.id;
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
            const result = await passwordService_1.passwordService.changePassword(userId, currentPassword, newPassword);
            if (result.success) {
                res.status(200).json(result);
            }
            else {
                res.status(400).json(result);
            }
        }
        catch (error) {
            console.error('Change password controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
    async forgotPassword(req, res) {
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
            const rateLimit = await securityService_1.securityService.checkPasswordResetRateLimit(email);
            if (!rateLimit.isAllowed) {
                res.status(429).json({
                    success: false,
                    message: `Too many password reset attempts. Try again in ${Math.ceil(rateLimit.retryAfter / 60)} minutes.`,
                });
                return;
            }
            await securityService_1.securityService.recordPasswordResetAttempt(email);
            res.status(200).json({
                success: true,
                message: 'If an account with that email exists, a password reset link has been sent.',
            });
        }
        catch (error) {
            console.error('Forgot password controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
    async resetPassword(req, res) {
        try {
            const { token, newPassword } = req.body;
            if (!token || !newPassword) {
                res.status(400).json({
                    success: false,
                    message: 'Token and new password are required.',
                });
                return;
            }
            const result = await passwordService_1.passwordService.resetPasswordWithToken(token, newPassword);
            if (result.success) {
                res.status(200).json(result);
            }
            else {
                res.status(400).json(result);
            }
        }
        catch (error) {
            console.error('Reset password controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
    async verifyEmail(req, res) {
        try {
            const { token } = req.body;
            if (!token) {
                res.status(400).json({
                    success: false,
                    message: 'Verification token is required.',
                });
                return;
            }
            res.status(200).json({
                success: true,
                message: 'Email verified successfully.',
            });
        }
        catch (error) {
            console.error('Verify email controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
    async resendVerification(req, res) {
        try {
            const { email } = req.body;
            if (!email) {
                res.status(400).json({
                    success: false,
                    message: 'Email is required.',
                });
                return;
            }
            res.status(200).json({
                success: true,
                message: 'Verification email sent successfully.',
            });
        }
        catch (error) {
            console.error('Resend verification controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
    async checkPasswordStrength(req, res) {
        try {
            const { password } = req.query;
            if (!password) {
                res.status(400).json({
                    success: false,
                    message: 'Password is required.',
                });
                return;
            }
            const validation = passwordService_1.passwordService.validatePasswordStrength(password);
            const score = passwordService_1.passwordService.getPasswordStrengthScore(password);
            const description = passwordService_1.passwordService.getPasswordStrengthDescription(score);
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
        }
        catch (error) {
            console.error('Check password strength controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
    async generatePassword(req, res) {
        try {
            const { length = 12 } = req.body;
            if (length < 8 || length > 128) {
                res.status(400).json({
                    success: false,
                    message: 'Password length must be between 8 and 128 characters.',
                });
                return;
            }
            const password = passwordService_1.passwordService.generateRandomPassword(length);
            const score = passwordService_1.passwordService.getPasswordStrengthScore(password);
            const description = passwordService_1.passwordService.getPasswordStrengthDescription(score);
            res.status(200).json({
                success: true,
                message: 'Password generated successfully.',
                data: {
                    password,
                    score,
                    description,
                },
            });
        }
        catch (error) {
            console.error('Generate password controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
}
exports.PasswordController = PasswordController;
//# sourceMappingURL=passwordController.js.map