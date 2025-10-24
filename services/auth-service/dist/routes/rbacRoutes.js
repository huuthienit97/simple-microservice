"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createRBACRoutes = createRBACRoutes;
const express_1 = require("express");
const authMiddleware_1 = require("../middleware/authMiddleware");
const validation_1 = require("../middleware/validation");
const validation_2 = require("../middleware/validation");
function createRBACRoutes(rbacController) {
    const router = (0, express_1.Router)();
    router.use(authMiddleware_1.authenticateToken);
    router.use(authMiddleware_1.requireAuth);
    router.get('/roles', (req, res) => rbacController.getRoles(req, res));
    router.post('/roles', authMiddleware_1.requireSuperAdmin, (0, validation_1.validate)(validation_2.createRoleSchema), (req, res) => rbacController.createRole(req, res));
    router.get('/roles/:id', (0, validation_1.validateParams)(validation_2.roleIdSchema), (req, res) => rbacController.getRoleById(req, res));
    router.put('/roles/:id', authMiddleware_1.requireSuperAdmin, (0, validation_1.validateParams)(validation_2.roleIdSchema), (0, validation_1.validate)(validation_2.updateRoleSchema), (req, res) => rbacController.updateRole(req, res));
    router.delete('/roles/:id', authMiddleware_1.requireSuperAdmin, (0, validation_1.validateParams)(validation_2.roleIdSchema), (req, res) => rbacController.deleteRole(req, res));
    router.get('/permissions', (0, validation_1.validateQuery)(validation_2.resourceQuerySchema), (req, res) => rbacController.getPermissions(req, res));
    router.post('/permissions', authMiddleware_1.requireSuperAdmin, (0, validation_1.validate)(validation_2.createPermissionSchema), (req, res) => rbacController.createPermission(req, res));
    router.get('/users/:id/roles', (0, validation_1.validateParams)(validation_2.userIdSchema), (req, res) => rbacController.getUserRoles(req, res));
    router.post('/users/:id/roles', authMiddleware_1.requireAdmin, (0, validation_1.validateParams)(validation_2.userIdSchema), (0, validation_1.validate)(validation_2.assignRoleSchema), (req, res) => rbacController.assignRoleToUser(req, res));
    router.delete('/users/:id/roles/:roleId', authMiddleware_1.requireAdmin, (0, validation_1.validateParams)(validation_2.userIdSchema), (0, validation_1.validateParams)(validation_2.roleIdSchema), (req, res) => rbacController.removeRoleFromUser(req, res));
    router.get('/roles/:id/permissions', (0, validation_1.validateParams)(validation_2.roleIdSchema), (req, res) => rbacController.getRolePermissions(req, res));
    router.post('/roles/:id/permissions', authMiddleware_1.requireSuperAdmin, (0, validation_1.validateParams)(validation_2.roleIdSchema), (0, validation_1.validate)(validation_2.assignPermissionSchema), (req, res) => rbacController.assignPermissionToRole(req, res));
    router.delete('/roles/:id/permissions/:permissionId', authMiddleware_1.requireSuperAdmin, (0, validation_1.validateParams)(validation_2.roleIdSchema), (0, validation_1.validateParams)(validation_2.permissionIdSchema), (req, res) => rbacController.removePermissionFromRole(req, res));
    router.get('/users/:id/permissions', (0, validation_1.validateParams)(validation_2.userIdSchema), (req, res) => rbacController.getUserPermissions(req, res));
    return router;
}
//# sourceMappingURL=rbacRoutes.js.map