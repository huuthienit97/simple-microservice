"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rbacService = exports.RBACService = void 0;
const rbacModel_1 = require("../models/rbacModel");
const cache_1 = require("../utils/cache");
class RBACService {
    constructor() {
        this.cacheTTL = 5 * 60 * 1000;
    }
    async getAllRoles() {
        const cacheKey = 'rbac:roles:all';
        const cached = cache_1.cacheService.get(cacheKey);
        if (cached) {
            return cached;
        }
        const roles = await rbacModel_1.rbacModel.getAllRoles();
        cache_1.cacheService.set(cacheKey, roles, this.cacheTTL);
        return roles;
    }
    async getRoleById(id) {
        const cacheKey = `rbac:role:${id}`;
        const cached = cache_1.cacheService.get(cacheKey);
        if (cached) {
            return cached;
        }
        const role = await rbacModel_1.rbacModel.findRoleById(id);
        if (role) {
            cache_1.cacheService.set(cacheKey, role, this.cacheTTL);
        }
        return role;
    }
    async getRoleByName(name) {
        const cacheKey = `rbac:role:name:${name}`;
        const cached = cache_1.cacheService.get(cacheKey);
        if (cached) {
            return cached;
        }
        const role = await rbacModel_1.rbacModel.findRoleByName(name);
        if (role) {
            cache_1.cacheService.set(cacheKey, role, this.cacheTTL);
        }
        return role;
    }
    async createRole(data) {
        const role = await rbacModel_1.rbacModel.createRole(data);
        this.clearRoleCache();
        return role;
    }
    async updateRole(id, data) {
        const role = await rbacModel_1.rbacModel.updateRole(id, data);
        this.clearRoleCache();
        this.clearUserCache();
        return role;
    }
    async deleteRole(id) {
        const role = await rbacModel_1.rbacModel.deleteRole(id);
        this.clearRoleCache();
        this.clearUserCache();
        return role;
    }
    async getAllPermissions() {
        const cacheKey = 'rbac:permissions:all';
        const cached = cache_1.cacheService.get(cacheKey);
        if (cached) {
            return cached;
        }
        const permissions = await rbacModel_1.rbacModel.getAllPermissions();
        cache_1.cacheService.set(cacheKey, permissions, this.cacheTTL);
        return permissions;
    }
    async getPermissionsByResource(resource) {
        const cacheKey = `rbac:permissions:resource:${resource}`;
        const cached = cache_1.cacheService.get(cacheKey);
        if (cached) {
            return cached;
        }
        const permissions = await rbacModel_1.rbacModel.getPermissionsByResource(resource);
        cache_1.cacheService.set(cacheKey, permissions, this.cacheTTL);
        return permissions;
    }
    async createPermission(data) {
        const permission = await rbacModel_1.rbacModel.createPermission(data);
        this.clearPermissionCache();
        return permission;
    }
    async updatePermission(id, data) {
        const permission = await rbacModel_1.rbacModel.updatePermission(id, data);
        this.clearPermissionCache();
        this.clearUserCache();
        return permission;
    }
    async deletePermission(id) {
        const permission = await rbacModel_1.rbacModel.deletePermission(id);
        this.clearPermissionCache();
        this.clearUserCache();
        return permission;
    }
    async getUserRoles(userId) {
        const cacheKey = `rbac:user:${userId}:roles`;
        const cached = cache_1.cacheService.get(cacheKey);
        if (cached) {
            return cached;
        }
        const roles = await rbacModel_1.rbacModel.getUserRoles(userId);
        cache_1.cacheService.set(cacheKey, roles, this.cacheTTL);
        return roles;
    }
    async getUserPermissions(userId) {
        const cacheKey = `rbac:user:${userId}:permissions`;
        const cached = cache_1.cacheService.get(cacheKey);
        if (cached) {
            return cached;
        }
        const permissions = await rbacModel_1.rbacModel.getUserPermissions(userId);
        cache_1.cacheService.set(cacheKey, permissions, this.cacheTTL);
        return permissions;
    }
    async hasRole(userId, roleName) {
        const cacheKey = `rbac:user:${userId}:role:${roleName}`;
        const cached = cache_1.cacheService.get(cacheKey);
        if (cached !== null) {
            return cached;
        }
        const hasRole = await rbacModel_1.rbacModel.hasRole(userId, roleName);
        cache_1.cacheService.set(cacheKey, hasRole, this.cacheTTL);
        return hasRole;
    }
    async hasPermission(userId, permissionName) {
        const cacheKey = `rbac:user:${userId}:permission:${permissionName}`;
        const cached = cache_1.cacheService.get(cacheKey);
        if (cached !== null) {
            return cached;
        }
        const hasPermission = await rbacModel_1.rbacModel.hasPermission(userId, permissionName);
        cache_1.cacheService.set(cacheKey, hasPermission, this.cacheTTL);
        return hasPermission;
    }
    async hasResourcePermission(userId, resource, action) {
        const cacheKey = `rbac:user:${userId}:resource:${resource}:action:${action}`;
        const cached = cache_1.cacheService.get(cacheKey);
        if (cached !== null) {
            return cached;
        }
        const hasPermission = await rbacModel_1.rbacModel.hasResourcePermission(userId, resource, action);
        cache_1.cacheService.set(cacheKey, hasPermission, this.cacheTTL);
        return hasPermission;
    }
    async assignRoleToUser(userId, roleId) {
        const userRole = await rbacModel_1.rbacModel.assignRoleToUser(userId, roleId);
        this.clearUserCache(userId);
        return userRole;
    }
    async removeRoleFromUser(userId, roleId) {
        const userRole = await rbacModel_1.rbacModel.removeRoleFromUser(userId, roleId);
        this.clearUserCache(userId);
        return userRole;
    }
    async getRolePermissions(roleId) {
        const cacheKey = `rbac:role:${roleId}:permissions`;
        const cached = cache_1.cacheService.get(cacheKey);
        if (cached) {
            return cached;
        }
        const permissions = await rbacModel_1.rbacModel.getRolePermissions(roleId);
        cache_1.cacheService.set(cacheKey, permissions, this.cacheTTL);
        return permissions;
    }
    async assignPermissionToRole(roleId, permissionId) {
        const rolePermission = await rbacModel_1.rbacModel.assignPermissionToRole(roleId, permissionId);
        this.clearRoleCache();
        this.clearUserCache();
        return rolePermission;
    }
    async removePermissionFromRole(roleId, permissionId) {
        const rolePermission = await rbacModel_1.rbacModel.removePermissionFromRole(roleId, permissionId);
        this.clearRoleCache();
        this.clearUserCache();
        return rolePermission;
    }
    async isAdmin(userId) {
        return this.hasRole(userId, 'ADMIN') || this.hasRole(userId, 'SUPER_ADMIN');
    }
    async isSuperAdmin(userId) {
        return this.hasRole(userId, 'SUPER_ADMIN');
    }
    async getUserRoleNames(userId) {
        const roles = await this.getUserRoles(userId);
        return roles.map(role => role.name);
    }
    async getUserPermissionNames(userId) {
        const permissions = await this.getUserPermissions(userId);
        return permissions.map(permission => permission.name);
    }
    clearRoleCache() {
        cache_1.cacheService.deletePattern('rbac:role:');
        cache_1.cacheService.delete('rbac:roles:all');
    }
    clearPermissionCache() {
        cache_1.cacheService.deletePattern('rbac:permissions:');
    }
    clearUserCache(userId) {
        if (userId) {
            cache_1.cacheService.deletePattern(`rbac:user:${userId}:`);
        }
        else {
            cache_1.cacheService.deletePattern('rbac:user:');
        }
    }
}
exports.RBACService = RBACService;
exports.rbacService = new RBACService();
//# sourceMappingURL=rbacService.js.map