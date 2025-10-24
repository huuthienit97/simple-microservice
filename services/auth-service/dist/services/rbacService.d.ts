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
export declare class RBACService {
    private readonly cacheTTL;
    getAllRoles(): Promise<Role[]>;
    getRoleById(id: string): Promise<Role | null>;
    getRoleByName(name: string): Promise<Role | null>;
    createRole(data: {
        name: string;
        description?: string;
        isActive?: boolean;
    }): Promise<Role>;
    updateRole(id: string, data: {
        name?: string;
        description?: string;
        isActive?: boolean;
    }): Promise<Role>;
    deleteRole(id: string): Promise<Role>;
    getAllPermissions(): Promise<Permission[]>;
    getPermissionsByResource(resource: string): Promise<Permission[]>;
    createPermission(data: {
        name: string;
        resource: string;
        action: string;
        description?: string;
        isActive?: boolean;
    }): Promise<Permission>;
    updatePermission(id: string, data: {
        name?: string;
        resource?: string;
        action?: string;
        description?: string;
        isActive?: boolean;
    }): Promise<Permission>;
    deletePermission(id: string): Promise<Permission>;
    getUserRoles(userId: string): Promise<Role[]>;
    getUserPermissions(userId: string): Promise<Permission[]>;
    hasRole(userId: string, roleName: string): Promise<boolean>;
    hasPermission(userId: string, permissionName: string): Promise<boolean>;
    hasResourcePermission(userId: string, resource: string, action: string): Promise<boolean>;
    assignRoleToUser(userId: string, roleId: string): Promise<UserRole>;
    removeRoleFromUser(userId: string, roleId: string): Promise<UserRole>;
    getRolePermissions(roleId: string): Promise<Permission[]>;
    assignPermissionToRole(roleId: string, permissionId: string): Promise<RolePermission>;
    removePermissionFromRole(roleId: string, permissionId: string): Promise<RolePermission>;
    isAdmin(userId: string): Promise<boolean>;
    isSuperAdmin(userId: string): Promise<boolean>;
    getUserRoleNames(userId: string): Promise<string[]>;
    getUserPermissionNames(userId: string): Promise<string[]>;
    private clearRoleCache;
    private clearPermissionCache;
    private clearUserCache;
}
export declare const rbacService: RBACService;
//# sourceMappingURL=rbacService.d.ts.map