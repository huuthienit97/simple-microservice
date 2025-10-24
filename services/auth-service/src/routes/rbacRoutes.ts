/**
 * RBAC routes
 */

import { Router } from 'express';
import { RBACController } from '../controllers/rbacController';
import { authenticateToken, requireAuth, requireAdmin, requireSuperAdmin } from '../middleware/authMiddleware';
import { validate, validateParams, validateQuery } from '../middleware/validation';
import { 
  createRoleSchema, 
  updateRoleSchema, 
  createPermissionSchema, 
  updatePermissionSchema,
  assignRoleSchema,
  assignPermissionSchema,
  idSchema,
  roleIdSchema,
  permissionIdSchema,
  userIdSchema,
  resourceQuerySchema
} from '../middleware/validation';

export function createRBACRoutes(rbacController: RBACController): Router {
  const router = Router();

  // Apply authentication to all RBAC routes
  router.use(authenticateToken);
  router.use(requireAuth);

  // Role routes
  // GET /api/rbac/roles
  router.get('/roles',
    (req, res) => rbacController.getRoles(req, res)
  );

  // POST /api/rbac/roles
  router.post('/roles',
    requireSuperAdmin,
    validate(createRoleSchema),
    (req, res) => rbacController.createRole(req, res)
  );

  // GET /api/rbac/roles/:id
  router.get('/roles/:id',
    validateParams(roleIdSchema),
    (req, res) => rbacController.getRoleById(req, res)
  );

  // PUT /api/rbac/roles/:id
  router.put('/roles/:id',
    requireSuperAdmin,
    validateParams(roleIdSchema),
    validate(updateRoleSchema),
    (req, res) => rbacController.updateRole(req, res)
  );

  // DELETE /api/rbac/roles/:id
  router.delete('/roles/:id',
    requireSuperAdmin,
    validateParams(roleIdSchema),
    (req, res) => rbacController.deleteRole(req, res)
  );

  // Permission routes
  // GET /api/rbac/permissions
  router.get('/permissions',
    validateQuery(resourceQuerySchema),
    (req, res) => rbacController.getPermissions(req, res)
  );

  // POST /api/rbac/permissions
  router.post('/permissions',
    requireSuperAdmin,
    validate(createPermissionSchema),
    (req, res) => rbacController.createPermission(req, res)
  );

  // User-Role routes
  // GET /api/rbac/users/:id/roles
  router.get('/users/:id/roles',
    validateParams(userIdSchema),
    (req, res) => rbacController.getUserRoles(req, res)
  );

  // POST /api/rbac/users/:id/roles
  router.post('/users/:id/roles',
    requireAdmin,
    validateParams(userIdSchema),
    validate(assignRoleSchema),
    (req, res) => rbacController.assignRoleToUser(req, res)
  );

  // DELETE /api/rbac/users/:id/roles/:roleId
  router.delete('/users/:id/roles/:roleId',
    requireAdmin,
    validateParams(userIdSchema),
    validateParams(roleIdSchema),
    (req, res) => rbacController.removeRoleFromUser(req, res)
  );

  // Role-Permission routes
  // GET /api/rbac/roles/:id/permissions
  router.get('/roles/:id/permissions',
    validateParams(roleIdSchema),
    (req, res) => rbacController.getRolePermissions(req, res)
  );

  // POST /api/rbac/roles/:id/permissions
  router.post('/roles/:id/permissions',
    requireSuperAdmin,
    validateParams(roleIdSchema),
    validate(assignPermissionSchema),
    (req, res) => rbacController.assignPermissionToRole(req, res)
  );

  // DELETE /api/rbac/roles/:id/permissions/:permissionId
  router.delete('/roles/:id/permissions/:permissionId',
    requireSuperAdmin,
    validateParams(roleIdSchema),
    validateParams(permissionIdSchema),
    (req, res) => rbacController.removePermissionFromRole(req, res)
  );

  // User-Permission routes
  // GET /api/rbac/users/:id/permissions
  router.get('/users/:id/permissions',
    validateParams(userIdSchema),
    (req, res) => rbacController.getUserPermissions(req, res)
  );

  return router;
}
