/**
 * RBACService - Role-Based Access Control operations
 */

import { rbacModel } from '../models/rbacModel';
import { cacheService } from '../utils/cache';

export interface Role {
  id: string;
  name: string;
  description?: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Permission {
  id: string;
  name: string;
  resource: string;
  action: string;
  description?: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserRole {
  id: string;
  userId: string;
  roleId: string;
  isActive: boolean;
  createdAt: Date;
}

export interface RolePermission {
  id: string;
  roleId: string;
  permissionId: string;
  createdAt: Date;
}

export class RBACService {
  private readonly cacheTTL = 5 * 60 * 1000; // 5 minutes

  /**
   * Get all roles
   */
  async getAllRoles(): Promise<Role[]> {
    const cacheKey = 'rbac:roles:all';
    const cached = cacheService.get<Role[]>(cacheKey);
    
    if (cached) {
      return cached;
    }

    const roles = await rbacModel.getAllRoles();
    cacheService.set(cacheKey, roles, this.cacheTTL);
    
    return roles;
  }

  /**
   * Get role by ID
   */
  async getRoleById(id: string): Promise<Role | null> {
    const cacheKey = `rbac:role:${id}`;
    const cached = cacheService.get<Role>(cacheKey);
    
    if (cached) {
      return cached;
    }

    const role = await rbacModel.findRoleById(id);
    if (role) {
      cacheService.set(cacheKey, role, this.cacheTTL);
    }
    
    return role;
  }

  /**
   * Get role by name
   */
  async getRoleByName(name: string): Promise<Role | null> {
    const cacheKey = `rbac:role:name:${name}`;
    const cached = cacheService.get<Role>(cacheKey);
    
    if (cached) {
      return cached;
    }

    const role = await rbacModel.findRoleByName(name);
    if (role) {
      cacheService.set(cacheKey, role, this.cacheTTL);
    }
    
    return role;
  }

  /**
   * Create role
   */
  async createRole(data: {
    name: string;
    description?: string;
    isActive?: boolean;
  }): Promise<Role> {
    const role = await rbacModel.createRole(data);
    
    // Clear cache
    this.clearRoleCache();
    
    return role;
  }

  /**
   * Update role
   */
  async updateRole(id: string, data: {
    name?: string;
    description?: string;
    isActive?: boolean;
  }): Promise<Role> {
    const role = await rbacModel.updateRole(id, data);
    
    // Clear cache
    this.clearRoleCache();
    this.clearUserCache();
    
    return role;
  }

  /**
   * Delete role
   */
  async deleteRole(id: string): Promise<Role> {
    const role = await rbacModel.deleteRole(id);
    
    // Clear cache
    this.clearRoleCache();
    this.clearUserCache();
    
    return role;
  }

  /**
   * Get all permissions
   */
  async getAllPermissions(): Promise<Permission[]> {
    const cacheKey = 'rbac:permissions:all';
    const cached = cacheService.get<Permission[]>(cacheKey);
    
    if (cached) {
      return cached;
    }

    const permissions = await rbacModel.getAllPermissions();
    cacheService.set(cacheKey, permissions, this.cacheTTL);
    
    return permissions;
  }

  /**
   * Get permissions by resource
   */
  async getPermissionsByResource(resource: string): Promise<Permission[]> {
    const cacheKey = `rbac:permissions:resource:${resource}`;
    const cached = cacheService.get<Permission[]>(cacheKey);
    
    if (cached) {
      return cached;
    }

    const permissions = await rbacModel.getPermissionsByResource(resource);
    cacheService.set(cacheKey, permissions, this.cacheTTL);
    
    return permissions;
  }

  /**
   * Create permission
   */
  async createPermission(data: {
    name: string;
    resource: string;
    action: string;
    description?: string;
    isActive?: boolean;
  }): Promise<Permission> {
    const permission = await rbacModel.createPermission(data);
    
    // Clear cache
    this.clearPermissionCache();
    
    return permission;
  }

  /**
   * Update permission
   */
  async updatePermission(id: string, data: {
    name?: string;
    resource?: string;
    action?: string;
    description?: string;
    isActive?: boolean;
  }): Promise<Permission> {
    const permission = await rbacModel.updatePermission(id, data);
    
    // Clear cache
    this.clearPermissionCache();
    this.clearUserCache();
    
    return permission;
  }

  /**
   * Delete permission
   */
  async deletePermission(id: string): Promise<Permission> {
    const permission = await rbacModel.deletePermission(id);
    
    // Clear cache
    this.clearPermissionCache();
    this.clearUserCache();
    
    return permission;
  }

  /**
   * Get user roles
   */
  async getUserRoles(userId: string): Promise<Role[]> {
    const cacheKey = `rbac:user:${userId}:roles`;
    const cached = cacheService.get<Role[]>(cacheKey);
    
    if (cached) {
      return cached;
    }

    const roles = await rbacModel.getUserRoles(userId);
    cacheService.set(cacheKey, roles, this.cacheTTL);
    
    return roles;
  }

  /**
   * Get user permissions
   */
  async getUserPermissions(userId: string): Promise<Permission[]> {
    const cacheKey = `rbac:user:${userId}:permissions`;
    const cached = cacheService.get<Permission[]>(cacheKey);
    
    if (cached) {
      return cached;
    }

    const permissions = await rbacModel.getUserPermissions(userId);
    cacheService.set(cacheKey, permissions, this.cacheTTL);
    
    return permissions;
  }

  /**
   * Check if user has role
   */
  async hasRole(userId: string, roleName: string): Promise<boolean> {
    const cacheKey = `rbac:user:${userId}:role:${roleName}`;
    const cached = cacheService.get<boolean>(cacheKey);
    
    if (cached !== null) {
      return cached;
    }

    const hasRole = await rbacModel.hasRole(userId, roleName);
    cacheService.set(cacheKey, hasRole, this.cacheTTL);
    
    return hasRole;
  }

  /**
   * Check if user has permission
   */
  async hasPermission(userId: string, permissionName: string): Promise<boolean> {
    const cacheKey = `rbac:user:${userId}:permission:${permissionName}`;
    const cached = cacheService.get<boolean>(cacheKey);
    
    if (cached !== null) {
      return cached;
    }

    const hasPermission = await rbacModel.hasPermission(userId, permissionName);
    cacheService.set(cacheKey, hasPermission, this.cacheTTL);
    
    return hasPermission;
  }

  /**
   * Check if user has resource permission
   */
  async hasResourcePermission(
    userId: string,
    resource: string,
    action: string
  ): Promise<boolean> {
    const cacheKey = `rbac:user:${userId}:resource:${resource}:action:${action}`;
    const cached = cacheService.get<boolean>(cacheKey);
    
    if (cached !== null) {
      return cached;
    }

    const hasPermission = await rbacModel.hasResourcePermission(userId, resource, action);
    cacheService.set(cacheKey, hasPermission, this.cacheTTL);
    
    return hasPermission;
  }

  /**
   * Assign role to user
   */
  async assignRoleToUser(userId: string, roleId: string): Promise<UserRole> {
    const userRole = await rbacModel.assignRoleToUser(userId, roleId);
    
    // Clear user cache
    this.clearUserCache(userId);
    
    return userRole;
  }

  /**
   * Remove role from user
   */
  async removeRoleFromUser(userId: string, roleId: string): Promise<UserRole> {
    const userRole = await rbacModel.removeRoleFromUser(userId, roleId);
    
    // Clear user cache
    this.clearUserCache(userId);
    
    return userRole;
  }

  /**
   * Get role permissions
   */
  async getRolePermissions(roleId: string): Promise<Permission[]> {
    const cacheKey = `rbac:role:${roleId}:permissions`;
    const cached = cacheService.get<Permission[]>(cacheKey);
    
    if (cached) {
      return cached;
    }

    const permissions = await rbacModel.getRolePermissions(roleId);
    cacheService.set(cacheKey, permissions, this.cacheTTL);
    
    return permissions;
  }

  /**
   * Assign permission to role
   */
  async assignPermissionToRole(roleId: string, permissionId: string): Promise<RolePermission> {
    const rolePermission = await rbacModel.assignPermissionToRole(roleId, permissionId);
    
    // Clear cache
    this.clearRoleCache();
    this.clearUserCache();
    
    return rolePermission;
  }

  /**
   * Remove permission from role
   */
  async removePermissionFromRole(roleId: string, permissionId: string): Promise<RolePermission> {
    const rolePermission = await rbacModel.removePermissionFromRole(roleId, permissionId);
    
    // Clear cache
    this.clearRoleCache();
    this.clearUserCache();
    
    return rolePermission;
  }

  /**
   * Check if user is admin
   */
  async isAdmin(userId: string): Promise<boolean> {
    return this.hasRole(userId, 'ADMIN') || this.hasRole(userId, 'SUPER_ADMIN');
  }

  /**
   * Check if user is super admin
   */
  async isSuperAdmin(userId: string): Promise<boolean> {
    return this.hasRole(userId, 'SUPER_ADMIN');
  }

  /**
   * Get user role names
   */
  async getUserRoleNames(userId: string): Promise<string[]> {
    const roles = await this.getUserRoles(userId);
    return roles.map(role => role.name);
  }

  /**
   * Get user permission names
   */
  async getUserPermissionNames(userId: string): Promise<string[]> {
    const permissions = await this.getUserPermissions(userId);
    return permissions.map(permission => permission.name);
  }

  /**
   * Clear role cache
   */
  private clearRoleCache(): void {
    cacheService.deletePattern('rbac:role:');
    cacheService.delete('rbac:roles:all');
  }

  /**
   * Clear permission cache
   */
  private clearPermissionCache(): void {
    cacheService.deletePattern('rbac:permissions:');
  }

  /**
   * Clear user cache
   */
  private clearUserCache(userId?: string): void {
    if (userId) {
      cacheService.deletePattern(`rbac:user:${userId}:`);
    } else {
      cacheService.deletePattern('rbac:user:');
    }
  }
}

// Create and export instance
export const rbacService = new RBACService();
