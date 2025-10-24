"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RBACController = void 0;
const rbacService_1 = require("../services/rbacService");
class RBACController {
    async getRoles(req, res) {
        try {
            const roles = await rbacService_1.rbacService.getAllRoles();
            res.status(200).json({
                success: true,
                message: 'Roles retrieved successfully.',
                data: roles,
            });
        }
        catch (error) {
            console.error('Get roles controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
    async createRole(req, res) {
        try {
            const { name, description, isActive } = req.body;
            if (!name) {
                res.status(400).json({
                    success: false,
                    message: 'Role name is required.',
                });
                return;
            }
            const role = await rbacService_1.rbacService.createRole({
                name,
                description,
                isActive: isActive !== false,
            });
            res.status(201).json({
                success: true,
                message: 'Role created successfully.',
                data: role,
            });
        }
        catch (error) {
            console.error('Create role controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
    async getRoleById(req, res) {
        try {
            const { id } = req.params;
            if (!id) {
                res.status(400).json({
                    success: false,
                    message: 'Role ID is required.',
                });
                return;
            }
            const role = await rbacService_1.rbacService.getRoleById(id);
            if (role) {
                res.status(200).json({
                    success: true,
                    message: 'Role retrieved successfully.',
                    data: role,
                });
            }
            else {
                res.status(404).json({
                    success: false,
                    message: 'Role not found.',
                });
            }
        }
        catch (error) {
            console.error('Get role by ID controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
    async updateRole(req, res) {
        try {
            const { id } = req.params;
            const { name, description, isActive } = req.body;
            if (!id) {
                res.status(400).json({
                    success: false,
                    message: 'Role ID is required.',
                });
                return;
            }
            const role = await rbacService_1.rbacService.updateRole(id, {
                name,
                description,
                isActive,
            });
            res.status(200).json({
                success: true,
                message: 'Role updated successfully.',
                data: role,
            });
        }
        catch (error) {
            console.error('Update role controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
    async deleteRole(req, res) {
        try {
            const { id } = req.params;
            if (!id) {
                res.status(400).json({
                    success: false,
                    message: 'Role ID is required.',
                });
                return;
            }
            await rbacService_1.rbacService.deleteRole(id);
            res.status(200).json({
                success: true,
                message: 'Role deleted successfully.',
            });
        }
        catch (error) {
            console.error('Delete role controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
    async getPermissions(req, res) {
        try {
            const { resource } = req.query;
            let permissions;
            if (resource) {
                permissions = await rbacService_1.rbacService.getPermissionsByResource(resource);
            }
            else {
                permissions = await rbacService_1.rbacService.getAllPermissions();
            }
            res.status(200).json({
                success: true,
                message: 'Permissions retrieved successfully.',
                data: permissions,
            });
        }
        catch (error) {
            console.error('Get permissions controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
    async createPermission(req, res) {
        try {
            const { name, resource, action, description, isActive } = req.body;
            if (!name || !resource || !action) {
                res.status(400).json({
                    success: false,
                    message: 'Name, resource, and action are required.',
                });
                return;
            }
            const permission = await rbacService_1.rbacService.createPermission({
                name,
                resource,
                action,
                description,
                isActive: isActive !== false,
            });
            res.status(201).json({
                success: true,
                message: 'Permission created successfully.',
                data: permission,
            });
        }
        catch (error) {
            console.error('Create permission controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
    async getUserRoles(req, res) {
        try {
            const { id } = req.params;
            if (!id) {
                res.status(400).json({
                    success: false,
                    message: 'User ID is required.',
                });
                return;
            }
            const roles = await rbacService_1.rbacService.getUserRoles(id);
            res.status(200).json({
                success: true,
                message: 'User roles retrieved successfully.',
                data: roles,
            });
        }
        catch (error) {
            console.error('Get user roles controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
    async assignRoleToUser(req, res) {
        try {
            const { id } = req.params;
            const { roleId } = req.body;
            if (!id) {
                res.status(400).json({
                    success: false,
                    message: 'User ID is required.',
                });
                return;
            }
            if (!roleId) {
                res.status(400).json({
                    success: false,
                    message: 'Role ID is required.',
                });
                return;
            }
            const userRole = await rbacService_1.rbacService.assignRoleToUser(id, roleId);
            res.status(200).json({
                success: true,
                message: 'Role assigned to user successfully.',
                data: userRole,
            });
        }
        catch (error) {
            console.error('Assign role to user controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
    async removeRoleFromUser(req, res) {
        try {
            const { id, roleId } = req.params;
            if (!id || !roleId) {
                res.status(400).json({
                    success: false,
                    message: 'User ID and Role ID are required.',
                });
                return;
            }
            await rbacService_1.rbacService.removeRoleFromUser(id, roleId);
            res.status(200).json({
                success: true,
                message: 'Role removed from user successfully.',
            });
        }
        catch (error) {
            console.error('Remove role from user controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
    async getRolePermissions(req, res) {
        try {
            const { id } = req.params;
            if (!id) {
                res.status(400).json({
                    success: false,
                    message: 'Role ID is required.',
                });
                return;
            }
            const permissions = await rbacService_1.rbacService.getRolePermissions(id);
            res.status(200).json({
                success: true,
                message: 'Role permissions retrieved successfully.',
                data: permissions,
            });
        }
        catch (error) {
            console.error('Get role permissions controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
    async assignPermissionToRole(req, res) {
        try {
            const { id } = req.params;
            const { permissionId } = req.body;
            if (!id) {
                res.status(400).json({
                    success: false,
                    message: 'Role ID is required.',
                });
                return;
            }
            if (!permissionId) {
                res.status(400).json({
                    success: false,
                    message: 'Permission ID is required.',
                });
                return;
            }
            const rolePermission = await rbacService_1.rbacService.assignPermissionToRole(id, permissionId);
            res.status(200).json({
                success: true,
                message: 'Permission assigned to role successfully.',
                data: rolePermission,
            });
        }
        catch (error) {
            console.error('Assign permission to role controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
    async removePermissionFromRole(req, res) {
        try {
            const { id, permissionId } = req.params;
            if (!id || !permissionId) {
                res.status(400).json({
                    success: false,
                    message: 'Role ID and Permission ID are required.',
                });
                return;
            }
            await rbacService_1.rbacService.removePermissionFromRole(id, permissionId);
            res.status(200).json({
                success: true,
                message: 'Permission removed from role successfully.',
            });
        }
        catch (error) {
            console.error('Remove permission from role controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
    async getUserPermissions(req, res) {
        try {
            const { id } = req.params;
            if (!id) {
                res.status(400).json({
                    success: false,
                    message: 'User ID is required.',
                });
                return;
            }
            const permissions = await rbacService_1.rbacService.getUserPermissions(id);
            res.status(200).json({
                success: true,
                message: 'User permissions retrieved successfully.',
                data: permissions,
            });
        }
        catch (error) {
            console.error('Get user permissions controller error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error.',
            });
        }
    }
}
exports.RBACController = RBACController;
//# sourceMappingURL=rbacController.js.map