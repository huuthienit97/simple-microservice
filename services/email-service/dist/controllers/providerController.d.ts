import { Request, Response } from 'express';
import { ProviderService } from '../services/providerService';
import { ProviderModel } from '../models/providerModel';
export declare class ProviderController {
    private providerService;
    private providerModel;
    constructor(providerService: ProviderService, providerModel: ProviderModel);
    listProviders(_req: Request, res: Response): Promise<void>;
    getActiveProvider(_req: Request, res: Response): Promise<void>;
    getProvider(req: Request, res: Response): Promise<void>;
    addProvider(req: Request, res: Response): Promise<void>;
    updateProvider(req: Request, res: Response): Promise<void>;
    activateProvider(req: Request, res: Response): Promise<void>;
    removeProvider(req: Request, res: Response): Promise<void>;
    testProvider(req: Request, res: Response): Promise<void>;
    getProviderStats(req: Request, res: Response): Promise<void>;
    getProviderCapabilities(req: Request, res: Response): Promise<void>;
    healthCheckProviders(_req: Request, res: Response): Promise<void>;
    getProviderStatsSummary(_req: Request, res: Response): Promise<void>;
    updateProviderRateLimits(req: Request, res: Response): Promise<void>;
    getProviderHealthStatus(req: Request, res: Response): Promise<void>;
}
//# sourceMappingURL=providerController.d.ts.map