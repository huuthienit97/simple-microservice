export interface PasswordValidationResult {
    isValid: boolean;
    errors: string[];
}
export interface PasswordHistory {
    passwordHash: string;
    createdAt: Date;
}
export declare class PasswordService {
    private readonly saltRounds;
    constructor();
    hashPassword(password: string): Promise<string>;
    verifyPassword(password: string, hash: string): Promise<boolean>;
    validatePasswordStrength(password: string): PasswordValidationResult;
    generatePasswordResetToken(userId: string): Promise<string>;
    verifyPasswordResetToken(token: string): Promise<{
        userId: string;
    } | null>;
    resetPasswordWithToken(token: string, newPassword: string): Promise<{
        success: boolean;
        message: string;
    }>;
    changePassword(userId: string, currentPassword: string, newPassword: string): Promise<{
        success: boolean;
        message: string;
    }>;
    generateRandomPassword(length?: number): string;
    getPasswordStrengthScore(password: string): number;
    getPasswordStrengthDescription(score: number): string;
}
export declare const passwordService: PasswordService;
//# sourceMappingURL=passwordService.d.ts.map