import { Request, Response } from 'express';
import { TemplateService } from '../services/templateService';
import { TemplateModel } from '../models/templateModel';
export declare class TemplateController {
    private templateService;
    private templateModel;
    constructor(templateService: TemplateService, templateModel: TemplateModel);
    listTemplates(req: Request, res: Response): Promise<void>;
    getTemplate(req: Request, res: Response): Promise<void>;
    getTemplateByName(req: Request, res: Response): Promise<void>;
    createTemplate(req: Request, res: Response): Promise<void>;
    updateTemplate(req: Request, res: Response): Promise<void>;
    deleteTemplate(req: Request, res: Response): Promise<void>;
    testTemplate(req: Request, res: Response): Promise<void>;
    validateTemplate(req: Request, res: Response): Promise<void>;
    activateTemplate(req: Request, res: Response): Promise<void>;
    deactivateTemplate(req: Request, res: Response): Promise<void>;
    cloneTemplate(req: Request, res: Response): Promise<void>;
    getTemplateStats(_req: Request, res: Response): Promise<void>;
    getTemplatesByCategory(req: Request, res: Response): Promise<void>;
    searchTemplates(req: Request, res: Response): Promise<void>;
}
//# sourceMappingURL=templateController.d.ts.map