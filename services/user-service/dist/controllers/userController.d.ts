import { Request, Response } from 'express';
import { UserService } from '../services/userService';
export declare class UserController {
    private userService;
    constructor(userService: UserService);
    getUsers(req: Request, res: Response): Promise<void>;
    getUserById(req: Request, res: Response): Promise<void>;
    createUser(req: Request, res: Response): Promise<void>;
    updateUser(req: Request, res: Response): Promise<void>;
    deleteUser(req: Request, res: Response): Promise<void>;
    getUserProfile(req: Request, res: Response): Promise<void>;
    updateUserProfile(req: Request, res: Response): Promise<void>;
    getUserCount(req: Request, res: Response): Promise<void>;
}
//# sourceMappingURL=userController.d.ts.map