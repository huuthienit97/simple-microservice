import { PrismaClient, User, Session, Token, TokenType } from '@prisma/client';
export declare class AuthModel {
    private prisma;
    constructor(prisma: PrismaClient);
    findUserByEmail(email: string): Promise<User | null>;
    findUserById(id: string): Promise<User | null>;
    createUser(data: {
        email: string;
        passwordHash: string;
        isActive?: boolean;
    }): Promise<User>;
    updateUser(id: string, data: {
        email?: string;
        passwordHash?: string;
        isActive?: boolean;
        lastLoginAt?: Date;
        loginAttempts?: number;
        lockedUntil?: Date | null;
    }): Promise<User>;
    deleteUser(id: string): Promise<User>;
    incrementLoginAttempts(id: string): Promise<User>;
    resetLoginAttempts(id: string): Promise<User>;
    lockUser(id: string, lockedUntil: Date): Promise<User>;
    unlockUser(id: string): Promise<User>;
    createSession(data: {
        userId: string;
        token: string;
        expiresAt: Date;
        ipAddress?: string;
        userAgent?: string;
    }): Promise<Session>;
    findSessionByToken(token: string): Promise<Session | null>;
    findActiveSessionsByUserId(userId: string): Promise<Session[]>;
    revokeSession(id: string): Promise<Session>;
    revokeAllUserSessions(userId: string): Promise<{
        count: number;
    }>;
    deleteExpiredSessions(): Promise<{
        count: number;
    }>;
    createToken(data: {
        userId: string;
        token: string;
        type: TokenType;
        expiresAt: Date;
    }): Promise<Token>;
    findTokenByValue(token: string): Promise<Token | null>;
    findTokensByUserIdAndType(userId: string, type: TokenType): Promise<Token[]>;
    revokeToken(id: string): Promise<Token>;
    revokeTokenByValue(token: string): Promise<Token>;
    revokeAllUserTokens(userId: string, type?: TokenType): Promise<{
        count: number;
    }>;
    deleteExpiredTokens(): Promise<{
        count: number;
    }>;
    isUserLocked(id: string): Promise<boolean>;
    isUserActive(id: string): Promise<boolean>;
    getUserLoginAttempts(id: string): Promise<number>;
}
export declare const authModel: AuthModel;
//# sourceMappingURL=authModel.d.ts.map