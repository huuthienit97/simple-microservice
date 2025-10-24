"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserModel = void 0;
class UserModel {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findById(id) {
        return await this.prisma.user.findUnique({
            where: { id }
        });
    }
    async findByEmail(email) {
        return await this.prisma.user.findUnique({
            where: { email }
        });
    }
    async findMany(filters = {}, pagination = {}) {
        const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
        const skip = (page - 1) * limit;
        const where = {};
        if (filters.role) {
            where.role = filters.role;
        }
        if (filters.isActive !== undefined) {
            where.isActive = filters.isActive;
        }
        if (filters.isEmailVerified !== undefined) {
            where.isEmailVerified = filters.isEmailVerified;
        }
        if (filters.search) {
            where.OR = [
                { name: { contains: filters.search, mode: 'insensitive' } },
                { email: { contains: filters.search, mode: 'insensitive' } }
            ];
        }
        const [users, total] = await Promise.all([
            this.prisma.user.findMany({
                where,
                skip,
                take: limit,
                orderBy: { [sortBy]: sortOrder }
            }),
            this.prisma.user.count({ where })
        ]);
        return {
            users,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        };
    }
    async create(data) {
        return await this.prisma.user.create({
            data
        });
    }
    async update(id, data) {
        return await this.prisma.user.update({
            where: { id },
            data
        });
    }
    async delete(id) {
        return await this.prisma.user.update({
            where: { id },
            data: { isActive: false }
        });
    }
    async hardDelete(id) {
        return await this.prisma.user.delete({
            where: { id }
        });
    }
    async count(filters = {}) {
        const where = {};
        if (filters.role) {
            where.role = filters.role;
        }
        if (filters.isActive !== undefined) {
            where.isActive = filters.isActive;
        }
        if (filters.isEmailVerified !== undefined) {
            where.isEmailVerified = filters.isEmailVerified;
        }
        if (filters.search) {
            where.OR = [
                { name: { contains: filters.search, mode: 'insensitive' } },
                { email: { contains: filters.search, mode: 'insensitive' } }
            ];
        }
        return await this.prisma.user.count({ where });
    }
    async exists(id) {
        const user = await this.prisma.user.findUnique({
            where: { id },
            select: { id: true }
        });
        return !!user;
    }
    async emailExists(email, excludeId) {
        const where = { email };
        if (excludeId) {
            where.id = { not: excludeId };
        }
        const user = await this.prisma.user.findFirst({
            where,
            select: { id: true }
        });
        return !!user;
    }
}
exports.UserModel = UserModel;
//# sourceMappingURL=userModel.js.map