"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rbacModel = exports.RBACModel = void 0;
const client_1 = require("@prisma/client");
class RBACModel {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createRole(data) {
        return this.prisma.role.create({
            data,
        });
    }
    async findRoleById(id) {
        return this.prisma.role.findUnique({
            where: { id },
        });
    }
    async findRoleByName(name) {
        return this.prisma.role.findUnique({
            where: { name },
        });
    }
    async getAllRoles() {
        return this.prisma.role.findMany({
            where: { isActive: true },
            orderBy: { name: 'asc' },
        });
    }
    async updateRole(id, data) {
        return this.prisma.role.update({
            where: { id },
            data,
        });
    }
    async deleteRole(id) {
        return this.prisma.role.delete({
            where: { id },
        });
    }
    async createPermission(data) {
        return this.prisma.permission.create({
            data,
        });
    }
    async findPermissionById(id) {
        return this.prisma.permission.findUnique({
            where: { id },
        });
    }
    async findPermissionByName(name) {
        return this.prisma.permission.findUnique({
            where: { name },
        });
    }
    async findPermissionByResourceAndAction(resource, action) {
        return this.prisma.permission.findUnique({
            where: {
                resource_action: {
                    resource,
                    action,
                },
            },
        });
    }
    async getAllPermissions() {
        return this.prisma.permission.findMany({
            where: { isActive: true },
            orderBy: [{ resource: 'asc' }, { action: 'asc' }],
        });
    }
    async getPermissionsByResource(resource) {
        return this.prisma.permission.findMany({
            where: {
                resource,
                isActive: true,
            },
            orderBy: { action: 'asc' },
        });
    }
    async updatePermission(id, data) {
        return this.prisma.permission.update({
            where: { id },
            data,
        });
    }
    async deletePermission(id) {
        return this.prisma.permission.delete({
            where: { id },
        });
    }
    async assignRoleToUser(userId, roleId) {
        return this.prisma.userRole.upsert({
            where: {
                userId_roleId: {
                    userId,
                    roleId,
                },
            },
            update: {
                isActive: true,
            },
            create: {
                userId,
                roleId,
                isActive: true,
            },
        });
    }
    async removeRoleFromUser(userId, roleId) {
        return this.prisma.userRole.update({
            where: {
                userId_roleId: {
                    userId,
                    roleId,
                },
            },
            data: { isActive: false },
        });
    }
    async getUserRoles(userId) {
        const userRoles = await this.prisma.userRole.findMany({
            where: {
                userId,
                isActive: true,
            },
            include: {
                role: true,
            },
        });
        return userRoles.map(ur => ur.role);
    }
    async getUserRoleIds(userId) {
        const userRoles = await this.prisma.userRole.findMany({
            where: {
                userId,
                isActive: true,
            },
            select: { roleId: true },
        });
        return userRoles.map(ur => ur.roleId);
    }
    async hasRole(userId, roleName) {
        const userRole = await this.prisma.userRole.findFirst({
            where: {
                userId,
                isActive: true,
                role: {
                    name: roleName,
                    isActive: true,
                },
            },
        });
        return !!userRole;
    }
    async assignPermissionToRole(roleId, permissionId) {
        return this.prisma.rolePermission.upsert({
            where: {
                roleId_permissionId: {
                    roleId,
                    permissionId,
                },
            },
            update: {},
            create: {
                roleId,
                permissionId,
            },
        });
    }
    async removePermissionFromRole(roleId, permissionId) {
        return this.prisma.rolePermission.delete({
            where: {
                roleId_permissionId: {
                    roleId,
                    permissionId,
                },
            },
        });
    }
    async getRolePermissions(roleId) {
        const rolePermissions = await this.prisma.rolePermission.findMany({
            where: { roleId },
            include: {
                permission: true,
            },
        });
        return rolePermissions.map(rp => rp.permission);
    }
    async getRolePermissionIds(roleId) {
        const rolePermissions = await this.prisma.rolePermission.findMany({
            where: { roleId },
            select: { permissionId: true },
        });
        return rolePermissions.map(rp => rp.permissionId);
    }
    async getUserPermissions(userId) {
        const userRoles = await this.prisma.userRole.findMany({
            where: {
                userId,
                isActive: true,
            },
            include: {
                role: {
                    include: {
                        rolePermissions: {
                            include: {
                                permission: true,
                            },
                        },
                    },
                },
            },
        });
        const permissions = new Map();
        userRoles.forEach(userRole => {
            userRole.role.rolePermissions.forEach(rolePermission => {
                const permission = rolePermission.permission;
                if (permission.isActive) {
                    permissions.set(permission.id, permission);
                }
            });
        });
        return Array.from(permissions.values());
    }
    async hasPermission(userId, permissionName) {
        const userPermission = await this.prisma.userRole.findFirst({
            where: {
                userId,
                isActive: true,
                role: {
                    isActive: true,
                    rolePermissions: {
                        some: {
                            permission: {
                                name: permissionName,
                                isActive: true,
                            },
                        },
                    },
                },
            },
        });
        return !!userPermission;
    }
    async hasResourcePermission(userId, resource, action) {
        const userPermission = await this.prisma.userRole.findFirst({
            where: {
                userId,
                isActive: true,
                role: {
                    isActive: true,
                    rolePermissions: {
                        some: {
                            permission: {
                                resource,
                                action,
                                isActive: true,
                            },
                        },
                    },
                },
            },
        });
        return !!userPermission;
    }
    async getUserRoleCount(userId) {
        return this.prisma.userRole.count({
            where: {
                userId,
                isActive: true,
            },
        });
    }
    async getRoleUserCount(roleId) {
        return this.prisma.userRole.count({
            where: {
                roleId,
                isActive: true,
            },
        });
    }
    async getPermissionRoleCount(permissionId) {
        return this.prisma.rolePermission.count({
            where: { permissionId },
        });
    }
}
exports.RBACModel = RBACModel;
const prisma = new client_1.PrismaClient();
exports.rbacModel = new RBACModel(prisma);
//# sourceMappingURL=rbacModel.js.map