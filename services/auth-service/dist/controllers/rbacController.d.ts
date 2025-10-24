import { Request, Response } from 'express';
export declare class RBACController {
    getRoles(req: Request, res: Response): Promise<void>;
    createRole(req: Request, res: Response): Promise<void>;
    getRoleById(req: Request, res: Response): Promise<void>;
    updateRole(req: Request, res: Response): Promise<void>;
    deleteRole(req: Request, res: Response): Promise<void>;
    getPermissions(req: Request, res: Response): Promise<void>;
    createPermission(req: Request, res: Response): Promise<void>;
    getUserRoles(req: Request, res: Response): Promise<void>;
    assignRoleToUser(req: Request, res: Response): Promise<void>;
    removeRoleFromUser(req: Request, res: Response): Promise<void>;
    getRolePermissions(req: Request, res: Response): Promise<void>;
    assignPermissionToRole(req: Request, res: Response): Promise<void>;
    removePermissionFromRole(req: Request, res: Response): Promise<void>;
    getUserPermissions(req: Request, res: Response): Promise<void>;
}
//# sourceMappingURL=rbacController.d.ts.map