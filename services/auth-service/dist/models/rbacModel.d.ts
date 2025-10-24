import { PrismaClient, Role, Permission, UserRole, RolePermission } from '@prisma/client';
export declare class RBACModel {
    private prisma;
    constructor(prisma: PrismaClient);
    createRole(data: {
        name: string;
        description?: string;
        isActive?: boolean;
    }): Promise<Role>;
    findRoleById(id: string): Promise<Role | null>;
    findRoleByName(name: string): Promise<Role | null>;
    getAllRoles(): Promise<Role[]>;
    updateRole(id: string, data: {
        name?: string;
        description?: string;
        isActive?: boolean;
    }): Promise<Role>;
    deleteRole(id: string): Promise<Role>;
    createPermission(data: {
        name: string;
        resource: string;
        action: string;
        description?: string;
        isActive?: boolean;
    }): Promise<Permission>;
    findPermissionById(id: string): Promise<Permission | null>;
    findPermissionByName(name: string): Promise<Permission | null>;
    findPermissionByResourceAndAction(resource: string, action: string): Promise<Permission | null>;
    getAllPermissions(): Promise<Permission[]>;
    getPermissionsByResource(resource: string): Promise<Permission[]>;
    updatePermission(id: string, data: {
        name?: string;
        resource?: string;
        action?: string;
        description?: string;
        isActive?: boolean;
    }): Promise<Permission>;
    deletePermission(id: string): Promise<Permission>;
    assignRoleToUser(userId: string, roleId: string): Promise<UserRole>;
    removeRoleFromUser(userId: string, roleId: string): Promise<UserRole>;
    getUserRoles(userId: string): Promise<Role[]>;
    getUserRoleIds(userId: string): Promise<string[]>;
    hasRole(userId: string, roleName: string): Promise<boolean>;
    assignPermissionToRole(roleId: string, permissionId: string): Promise<RolePermission>;
    removePermissionFromRole(roleId: string, permissionId: string): Promise<RolePermission>;
    getRolePermissions(roleId: string): Promise<Permission[]>;
    getRolePermissionIds(roleId: string): Promise<string[]>;
    getUserPermissions(userId: string): Promise<Permission[]>;
    hasPermission(userId: string, permissionName: string): Promise<boolean>;
    hasResourcePermission(userId: string, resource: string, action: string): Promise<boolean>;
    getUserRoleCount(userId: string): Promise<number>;
    getRoleUserCount(roleId: string): Promise<number>;
    getPermissionRoleCount(permissionId: string): Promise<number>;
}
export declare const rbacModel: RBACModel;
//# sourceMappingURL=rbacModel.d.ts.map