/**
 * AuthModel - Database operations for authentication
 */

import { PrismaClient, User, Session, Token, TokenType } from '@prisma/client';

export class AuthModel {
  constructor(private prisma: PrismaClient) {}

  // User operations
  async findUserByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async findUserById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { id },
    });
  }

  async createUser(data: {
    email: string;
    passwordHash: string;
    isActive?: boolean;
  }): Promise<User> {
    return this.prisma.user.create({
      data,
    });
  }

  async updateUser(id: string, data: {
    email?: string;
    passwordHash?: string;
    isActive?: boolean;
    lastLoginAt?: Date;
    loginAttempts?: number;
    lockedUntil?: Date | null;
  }): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data,
    });
  }

  async deleteUser(id: string): Promise<User> {
    return this.prisma.user.delete({
      where: { id },
    });
  }

  async incrementLoginAttempts(id: string): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data: {
        loginAttempts: {
          increment: 1,
        },
      },
    });
  }

  async resetLoginAttempts(id: string): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data: {
        loginAttempts: 0,
        lockedUntil: null,
      },
    });
  }

  async lockUser(id: string, lockedUntil: Date): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data: {
        lockedUntil,
      },
    });
  }

  async unlockUser(id: string): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data: {
        lockedUntil: null,
        loginAttempts: 0,
      },
    });
  }

  // Session operations
  async createSession(data: {
    userId: string;
    token: string;
    expiresAt: Date;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<Session> {
    return this.prisma.session.create({
      data,
    });
  }

  async findSessionByToken(token: string): Promise<Session | null> {
    return this.prisma.session.findUnique({
      where: { token },
    });
  }

  async findActiveSessionsByUserId(userId: string): Promise<Session[]> {
    return this.prisma.session.findMany({
      where: {
        userId,
        isActive: true,
        expiresAt: {
          gt: new Date(),
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async revokeSession(id: string): Promise<Session> {
    return this.prisma.session.update({
      where: { id },
      data: { isActive: false },
    });
  }

  async revokeAllUserSessions(userId: string): Promise<{ count: number }> {
    return this.prisma.session.updateMany({
      where: {
        userId,
        isActive: true,
      },
      data: { isActive: false },
    });
  }

  async deleteExpiredSessions(): Promise<{ count: number }> {
    return this.prisma.session.deleteMany({
      where: {
        expiresAt: {
          lt: new Date(),
        },
      },
    });
  }

  // Token operations
  async createToken(data: {
    userId: string;
    token: string;
    type: TokenType;
    expiresAt: Date;
  }): Promise<Token> {
    return this.prisma.token.create({
      data,
    });
  }

  async findTokenByValue(token: string): Promise<Token | null> {
    return this.prisma.token.findUnique({
      where: { token },
    });
  }

  async findTokensByUserIdAndType(
    userId: string,
    type: TokenType
  ): Promise<Token[]> {
    return this.prisma.token.findMany({
      where: {
        userId,
        type,
        isActive: true,
        expiresAt: {
          gt: new Date(),
        },
      },
    });
  }

  async revokeToken(id: string): Promise<Token> {
    return this.prisma.token.update({
      where: { id },
      data: { isActive: false },
    });
  }

  async revokeTokenByValue(token: string): Promise<Token> {
    return this.prisma.token.update({
      where: { token },
      data: { isActive: false },
    });
  }

  async revokeAllUserTokens(userId: string, type?: TokenType): Promise<{ count: number }> {
    const where: any = {
      userId,
      isActive: true,
    };

    if (type) {
      where.type = type;
    }

    return this.prisma.token.updateMany({
      where,
      data: { isActive: false },
    });
  }

  async deleteExpiredTokens(): Promise<{ count: number }> {
    return this.prisma.token.deleteMany({
      where: {
        expiresAt: {
          lt: new Date(),
        },
      },
    });
  }

  // Utility methods
  async isUserLocked(id: string): Promise<boolean> {
    const user = await this.findUserById(id);
    if (!user || !user.lockedUntil) {
      return false;
    }
    return user.lockedUntil > new Date();
  }

  async isUserActive(id: string): Promise<boolean> {
    const user = await this.findUserById(id);
    return user ? user.isActive : false;
  }

  async getUserLoginAttempts(id: string): Promise<number> {
    const user = await this.findUserById(id);
    return user ? user.loginAttempts : 0;
  }
}

// Create and export instance
const prisma = new PrismaClient();
export const authModel = new AuthModel(prisma);
