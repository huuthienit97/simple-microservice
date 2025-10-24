import { Router } from 'express';
import { EmailModel } from '../models/emailModel';
import { TemplateService } from '../services/templateService';
import { ProviderService } from '../services/providerService';
import { RateLimitService } from '../services/rateLimitService';
export declare function createEmailRoutes(emailModel: EmailModel, templateService: TemplateService, providerService: ProviderService, rateLimitService: RateLimitService): Router;
//# sourceMappingURL=emailRoutes.d.ts.map