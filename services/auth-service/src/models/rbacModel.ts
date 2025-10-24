/**
 * RBACModel - Database operations for Role-Based Access Control
 */

import { PrismaClient, Role, Permission, UserRole, RolePermission } from '@prisma/client';

export class RBACModel {
  constructor(private prisma: PrismaClient) {}

  // Role operations
  async createRole(data: {
    name: string;
    description?: string;
    isActive?: boolean;
  }): Promise<Role> {
    return this.prisma.role.create({
      data,
    });
  }

  async findRoleById(id: string): Promise<Role | null> {
    return this.prisma.role.findUnique({
      where: { id },
    });
  }

  async findRoleByName(name: string): Promise<Role | null> {
    return this.prisma.role.findUnique({
      where: { name },
    });
  }

  async getAllRoles(): Promise<Role[]> {
    return this.prisma.role.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });
  }

  async updateRole(id: string, data: {
    name?: string;
    description?: string;
    isActive?: boolean;
  }): Promise<Role> {
    return this.prisma.role.update({
      where: { id },
      data,
    });
  }

  async deleteRole(id: string): Promise<Role> {
    return this.prisma.role.delete({
      where: { id },
    });
  }

  // Permission operations
  async createPermission(data: {
    name: string;
    resource: string;
    action: string;
    description?: string;
    isActive?: boolean;
  }): Promise<Permission> {
    return this.prisma.permission.create({
      data,
    });
  }

  async findPermissionById(id: string): Promise<Permission | null> {
    return this.prisma.permission.findUnique({
      where: { id },
    });
  }

  async findPermissionByName(name: string): Promise<Permission | null> {
    return this.prisma.permission.findUnique({
      where: { name },
    });
  }

  async findPermissionByResourceAndAction(
    resource: string,
    action: string
  ): Promise<Permission | null> {
    return this.prisma.permission.findUnique({
      where: {
        resource_action: {
          resource,
          action,
        },
      },
    });
  }

  async getAllPermissions(): Promise<Permission[]> {
    return this.prisma.permission.findMany({
      where: { isActive: true },
      orderBy: [{ resource: 'asc' }, { action: 'asc' }],
    });
  }

  async getPermissionsByResource(resource: string): Promise<Permission[]> {
    return this.prisma.permission.findMany({
      where: {
        resource,
        isActive: true,
      },
      orderBy: { action: 'asc' },
    });
  }

  async updatePermission(id: string, data: {
    name?: string;
    resource?: string;
    action?: string;
    description?: string;
    isActive?: boolean;
  }): Promise<Permission> {
    return this.prisma.permission.update({
      where: { id },
      data,
    });
  }

  async deletePermission(id: string): Promise<Permission> {
    return this.prisma.permission.delete({
      where: { id },
    });
  }

  // User-Role operations
  async assignRoleToUser(userId: string, roleId: string): Promise<UserRole> {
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

  async removeRoleFromUser(userId: string, roleId: string): Promise<UserRole> {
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

  async getUserRoles(userId: string): Promise<Role[]> {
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

  async getUserRoleIds(userId: string): Promise<string[]> {
    const userRoles = await this.prisma.userRole.findMany({
      where: {
        userId,
        isActive: true,
      },
      select: { roleId: true },
    });

    return userRoles.map(ur => ur.roleId);
  }

  async hasRole(userId: string, roleName: string): Promise<boolean> {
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

  // Role-Permission operations
  async assignPermissionToRole(roleId: string, permissionId: string): Promise<RolePermission> {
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

  async removePermissionFromRole(roleId: string, permissionId: string): Promise<RolePermission> {
    return this.prisma.rolePermission.delete({
      where: {
        roleId_permissionId: {
          roleId,
          permissionId,
        },
      },
    });
  }

  async getRolePermissions(roleId: string): Promise<Permission[]> {
    const rolePermissions = await this.prisma.rolePermission.findMany({
      where: { roleId },
      include: {
        permission: true,
      },
    });

    return rolePermissions.map(rp => rp.permission);
  }

  async getRolePermissionIds(roleId: string): Promise<string[]> {
    const rolePermissions = await this.prisma.rolePermission.findMany({
      where: { roleId },
      select: { permissionId: true },
    });

    return rolePermissions.map(rp => rp.permissionId);
  }

  // User permission operations
  async getUserPermissions(userId: string): Promise<Permission[]> {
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

    const permissions = new Map<string, Permission>();
    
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

  async hasPermission(userId: string, permissionName: string): Promise<boolean> {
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

  async hasResourcePermission(
    userId: string,
    resource: string,
    action: string
  ): Promise<boolean> {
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

  // Utility methods
  async getUserRoleCount(userId: string): Promise<number> {
    return this.prisma.userRole.count({
      where: {
        userId,
        isActive: true,
      },
    });
  }

  async getRoleUserCount(roleId: string): Promise<number> {
    return this.prisma.userRole.count({
      where: {
        roleId,
        isActive: true,
      },
    });
  }

  async getPermissionRoleCount(permissionId: string): Promise<number> {
    return this.prisma.rolePermission.count({
      where: { permissionId },
    });
  }
}

// Create and export instance
const prisma = new PrismaClient();
export const rbacModel = new RBACModel(prisma);
