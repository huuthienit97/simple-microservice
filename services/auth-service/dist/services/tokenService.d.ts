export interface TokenPayload {
    userId: string;
    email: string;
    role?: string;
    permissions?: string[];
    iat?: number;
    exp?: number;
}
export interface TokenPair {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
}
export declare class TokenService {
    private readonly jwtSecret;
    private readonly accessTokenExpiry;
    private readonly refreshTokenExpiry;
    constructor();
    generateAccessToken(payload: Omit<TokenPayload, 'iat' | 'exp'>): Promise<string>;
    generateRefreshToken(userId: string): Promise<string>;
    generateTokenPair(userId: string, email: string, role?: string, permissions?: string[]): Promise<TokenPair>;
    verifyAccessToken(token: string): Promise<TokenPayload | null>;
    verifyRefreshToken(token: string): Promise<{
        userId: string;
        tokenId: string;
    } | null>;
    refreshAccessToken(refreshToken: string, userEmail: string, userRole?: string, userPermissions?: string[]): Promise<{
        accessToken: string;
        expiresIn: number;
    } | null>;
    blacklistToken(token: string): Promise<void>;
    isTokenBlacklisted(token: string): Promise<boolean>;
    revokeRefreshToken(token: string): Promise<boolean>;
    revokeAllUserTokens(userId: string): Promise<boolean>;
    generatePasswordResetToken(userId: string): Promise<string>;
    verifyPasswordResetToken(token: string): Promise<{
        userId: string;
    } | null>;
    generateEmailVerificationToken(userId: string): Promise<string>;
    verifyEmailVerificationToken(token: string): Promise<{
        userId: string;
    } | null>;
    cleanExpiredTokens(): Promise<number>;
    private parseExpiry;
}
export declare const tokenService: TokenService;
//# sourceMappingURL=tokenService.d.ts.map