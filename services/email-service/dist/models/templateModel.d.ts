import { PrismaClient, EmailTemplate } from '@prisma/client';
export interface TemplateData {
    name: string;
    subject: string;
    htmlTemplate: string;
    textTemplate?: string;
    variables?: any;
    category?: string;
    isActive?: boolean;
}
export interface TemplateFilters {
    category?: string;
    isActive?: boolean;
    search?: string;
}
export interface TemplateStats {
    total: number;
    active: number;
    inactive: number;
    byCategory: Record<string, number>;
    recentTemplates: EmailTemplate[];
}
export declare class TemplateModel {
    private prisma;
    constructor(prisma: PrismaClient);
    createTemplate(data: TemplateData): Promise<EmailTemplate>;
    getTemplateById(id: string): Promise<EmailTemplate | null>;
    getTemplateByName(name: string): Promise<EmailTemplate | null>;
    updateTemplate(id: string, data: Partial<TemplateData>): Promise<EmailTemplate>;
    deleteTemplate(id: string): Promise<EmailTemplate>;
    listTemplates(filters?: TemplateFilters, limit?: number, offset?: number): Promise<EmailTemplate[]>;
    getTemplateStats(): Promise<TemplateStats>;
    activateTemplate(id: string): Promise<EmailTemplate>;
    deactivateTemplate(id: string): Promise<EmailTemplate>;
    cloneTemplate(id: string, newName: string): Promise<EmailTemplate>;
    getTemplatesByCategory(category: string): Promise<EmailTemplate[]>;
    searchTemplates(query: string, limit?: number): Promise<EmailTemplate[]>;
    getTemplateUsageCount(templateId: string): Promise<number>;
    getMostUsedTemplates(limit?: number): Promise<Array<{
        template: EmailTemplate;
        usageCount: number;
    }>>;
    isTemplateNameUnique(name: string, excludeId?: string): Promise<boolean>;
    getTemplateVariables(templateId: string): Promise<any>;
    updateTemplateVariables(templateId: string, variables: any): Promise<EmailTemplate>;
}
//# sourceMappingURL=templateModel.d.ts.map