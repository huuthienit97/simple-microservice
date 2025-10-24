/**
 * RBACController - Role-Based Access Control endpoints
 */

import { Request, Response } from 'express';
import { rbacService } from '../services/rbacService';

export class RBACController {
  /**
   * GET /api/rbac/roles
   */
  async getRoles(req: Request, res: Response): Promise<void> {
    try {
      const roles = await rbacService.getAllRoles();

      res.status(200).json({
        success: true,
        message: 'Roles retrieved successfully.',
        data: roles,
      });
    } catch (error) {
      console.error('Get roles controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }

  /**
   * POST /api/rbac/roles
   */
  async createRole(req: Request, res: Response): Promise<void> {
    try {
      const { name, description, isActive } = req.body;

      if (!name) {
        res.status(400).json({
          success: false,
          message: 'Role name is required.',
        });
        return;
      }

      const role = await rbacService.createRole({
        name,
        description,
        isActive: isActive !== false,
      });

      res.status(201).json({
        success: true,
        message: 'Role created successfully.',
        data: role,
      });
    } catch (error) {
      console.error('Create role controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }

  /**
   * GET /api/rbac/roles/:id
   */
  async getRoleById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      if (!id) {
        res.status(400).json({
          success: false,
          message: 'Role ID is required.',
        });
        return;
      }

      const role = await rbacService.getRoleById(id);

      if (role) {
        res.status(200).json({
          success: true,
          message: 'Role retrieved successfully.',
          data: role,
        });
      } else {
        res.status(404).json({
          success: false,
          message: 'Role not found.',
        });
      }
    } catch (error) {
      console.error('Get role by ID controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }

  /**
   * PUT /api/rbac/roles/:id
   */
  async updateRole(req: Request, res: Response): Promise<void> {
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

      const role = await rbacService.updateRole(id, {
        name,
        description,
        isActive,
      });

      res.status(200).json({
        success: true,
        message: 'Role updated successfully.',
        data: role,
      });
    } catch (error) {
      console.error('Update role controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }

  /**
   * DELETE /api/rbac/roles/:id
   */
  async deleteRole(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      if (!id) {
        res.status(400).json({
          success: false,
          message: 'Role ID is required.',
        });
        return;
      }

      await rbacService.deleteRole(id);

      res.status(200).json({
        success: true,
        message: 'Role deleted successfully.',
      });
    } catch (error) {
      console.error('Delete role controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }

  /**
   * GET /api/rbac/permissions
   */
  async getPermissions(req: Request, res: Response): Promise<void> {
    try {
      const { resource } = req.query;

      let permissions;
      if (resource) {
        permissions = await rbacService.getPermissionsByResource(resource as string);
      } else {
        permissions = await rbacService.getAllPermissions();
      }

      res.status(200).json({
        success: true,
        message: 'Permissions retrieved successfully.',
        data: permissions,
      });
    } catch (error) {
      console.error('Get permissions controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }

  /**
   * POST /api/rbac/permissions
   */
  async createPermission(req: Request, res: Response): Promise<void> {
    try {
      const { name, resource, action, description, isActive } = req.body;

      if (!name || !resource || !action) {
        res.status(400).json({
          success: false,
          message: 'Name, resource, and action are required.',
        });
        return;
      }

      const permission = await rbacService.createPermission({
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
    } catch (error) {
      console.error('Create permission controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }

  /**
   * GET /api/rbac/users/:id/roles
   */
  async getUserRoles(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      if (!id) {
        res.status(400).json({
          success: false,
          message: 'User ID is required.',
        });
        return;
      }

      const roles = await rbacService.getUserRoles(id);

      res.status(200).json({
        success: true,
        message: 'User roles retrieved successfully.',
        data: roles,
      });
    } catch (error) {
      console.error('Get user roles controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }

  /**
   * POST /api/rbac/users/:id/roles
   */
  async assignRoleToUser(req: Request, res: Response): Promise<void> {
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

      const userRole = await rbacService.assignRoleToUser(id, roleId);

      res.status(200).json({
        success: true,
        message: 'Role assigned to user successfully.',
        data: userRole,
      });
    } catch (error) {
      console.error('Assign role to user controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }

  /**
   * DELETE /api/rbac/users/:id/roles/:roleId
   */
  async removeRoleFromUser(req: Request, res: Response): Promise<void> {
    try {
      const { id, roleId } = req.params;

      if (!id || !roleId) {
        res.status(400).json({
          success: false,
          message: 'User ID and Role ID are required.',
        });
        return;
      }

      await rbacService.removeRoleFromUser(id, roleId);

      res.status(200).json({
        success: true,
        message: 'Role removed from user successfully.',
      });
    } catch (error) {
      console.error('Remove role from user controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }

  /**
   * GET /api/rbac/roles/:id/permissions
   */
  async getRolePermissions(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      if (!id) {
        res.status(400).json({
          success: false,
          message: 'Role ID is required.',
        });
        return;
      }

      const permissions = await rbacService.getRolePermissions(id);

      res.status(200).json({
        success: true,
        message: 'Role permissions retrieved successfully.',
        data: permissions,
      });
    } catch (error) {
      console.error('Get role permissions controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }

  /**
   * POST /api/rbac/roles/:id/permissions
   */
  async assignPermissionToRole(req: Request, res: Response): Promise<void> {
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

      const rolePermission = await rbacService.assignPermissionToRole(id, permissionId);

      res.status(200).json({
        success: true,
        message: 'Permission assigned to role successfully.',
        data: rolePermission,
      });
    } catch (error) {
      console.error('Assign permission to role controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }

  /**
   * DELETE /api/rbac/roles/:id/permissions/:permissionId
   */
  async removePermissionFromRole(req: Request, res: Response): Promise<void> {
    try {
      const { id, permissionId } = req.params;

      if (!id || !permissionId) {
        res.status(400).json({
          success: false,
          message: 'Role ID and Permission ID are required.',
        });
        return;
      }

      await rbacService.removePermissionFromRole(id, permissionId);

      res.status(200).json({
        success: true,
        message: 'Permission removed from role successfully.',
      });
    } catch (error) {
      console.error('Remove permission from role controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }

  /**
   * GET /api/rbac/users/:id/permissions
   */
  async getUserPermissions(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      if (!id) {
        res.status(400).json({
          success: false,
          message: 'User ID is required.',
        });
        return;
      }

      const permissions = await rbacService.getUserPermissions(id);

      res.status(200).json({
        success: true,
        message: 'User permissions retrieved successfully.',
        data: permissions,
      });
    } catch (error) {
      console.error('Get user permissions controller error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error.',
      });
    }
  }
}
