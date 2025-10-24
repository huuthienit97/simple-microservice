"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authModel = exports.AuthModel = void 0;
const client_1 = require("@prisma/client");
class AuthModel {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findUserByEmail(email) {
        return this.prisma.user.findUnique({
            where: { email },
        });
    }
    async findUserById(id) {
        return this.prisma.user.findUnique({
            where: { id },
        });
    }
    async createUser(data) {
        return this.prisma.user.create({
            data,
        });
    }
    async updateUser(id, data) {
        return this.prisma.user.update({
            where: { id },
            data,
        });
    }
    async deleteUser(id) {
        return this.prisma.user.delete({
            where: { id },
        });
    }
    async incrementLoginAttempts(id) {
        return this.prisma.user.update({
            where: { id },
            data: {
                loginAttempts: {
                    increment: 1,
                },
            },
        });
    }
    async resetLoginAttempts(id) {
        return this.prisma.user.update({
            where: { id },
            data: {
                loginAttempts: 0,
                lockedUntil: null,
            },
        });
    }
    async lockUser(id, lockedUntil) {
        return this.prisma.user.update({
            where: { id },
            data: {
                lockedUntil,
            },
        });
    }
    async unlockUser(id) {
        return this.prisma.user.update({
            where: { id },
            data: {
                lockedUntil: null,
                loginAttempts: 0,
            },
        });
    }
    async createSession(data) {
        return this.prisma.session.create({
            data,
        });
    }
    async findSessionByToken(token) {
        return this.prisma.session.findUnique({
            where: { token },
        });
    }
    async findActiveSessionsByUserId(userId) {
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
    async revokeSession(id) {
        return this.prisma.session.update({
            where: { id },
            data: { isActive: false },
        });
    }
    async revokeAllUserSessions(userId) {
        return this.prisma.session.updateMany({
            where: {
                userId,
                isActive: true,
            },
            data: { isActive: false },
        });
    }
    async deleteExpiredSessions() {
        return this.prisma.session.deleteMany({
            where: {
                expiresAt: {
                    lt: new Date(),
                },
            },
        });
    }
    async createToken(data) {
        return this.prisma.token.create({
            data,
        });
    }
    async findTokenByValue(token) {
        return this.prisma.token.findUnique({
            where: { token },
        });
    }
    async findTokensByUserIdAndType(userId, type) {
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
    async revokeToken(id) {
        return this.prisma.token.update({
            where: { id },
            data: { isActive: false },
        });
    }
    async revokeTokenByValue(token) {
        return this.prisma.token.update({
            where: { token },
            data: { isActive: false },
        });
    }
    async revokeAllUserTokens(userId, type) {
        const where = {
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
    async deleteExpiredTokens() {
        return this.prisma.token.deleteMany({
            where: {
                expiresAt: {
                    lt: new Date(),
                },
            },
        });
    }
    async isUserLocked(id) {
        const user = await this.findUserById(id);
        if (!user || !user.lockedUntil) {
            return false;
        }
        return user.lockedUntil > new Date();
    }
    async isUserActive(id) {
        const user = await this.findUserById(id);
        return user ? user.isActive : false;
    }
    async getUserLoginAttempts(id) {
        const user = await this.findUserById(id);
        return user ? user.loginAttempts : 0;
    }
}
exports.AuthModel = AuthModel;
const prisma = new client_1.PrismaClient();
exports.authModel = new AuthModel(prisma);
//# sourceMappingURL=authModel.js.map