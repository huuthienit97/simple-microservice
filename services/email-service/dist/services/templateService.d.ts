import Handlebars from 'handlebars';
import { PrismaClient } from '@prisma/client';
export interface TemplateData {
    [key: string]: any;
}
export interface RenderedTemplate {
    html: string;
    text?: string;
    subject: string;
}
export interface TemplateValidationResult {
    isValid: boolean;
    errors: string[];
    warnings: string[];
}
export declare class TemplateService {
    private prisma;
    private handlebars;
    private customHelpers;
    constructor(prisma: PrismaClient);
    private registerDefaultHelpers;
    registerHelper(name: string, helper: Handlebars.HelperDelegate): void;
    unregisterHelper(name: string): void;
    renderTemplate(templateName: string, data: TemplateData): Promise<RenderedTemplate>;
    validateTemplate(template: string): TemplateValidationResult;
    getTemplate(name: string): Promise<{
        name: string;
        id: string;
        subject: string;
        createdAt: Date;
        updatedAt: Date;
        htmlTemplate: string;
        textTemplate: string | null;
        variables: import("@prisma/client/runtime/library").JsonValue | null;
        category: string;
        isActive: boolean;
    } | null>;
    getTemplateById(id: string): Promise<{
        name: string;
        id: string;
        subject: string;
        createdAt: Date;
        updatedAt: Date;
        htmlTemplate: string;
        textTemplate: string | null;
        variables: import("@prisma/client/runtime/library").JsonValue | null;
        category: string;
        isActive: boolean;
    } | null>;
    createTemplate(template: {
        name: string;
        subject: string;
        htmlTemplate: string;
        textTemplate?: string;
        variables?: any;
        category?: string;
    }): Promise<{
        name: string;
        id: string;
        subject: string;
        createdAt: Date;
        updatedAt: Date;
        htmlTemplate: string;
        textTemplate: string | null;
        variables: import("@prisma/client/runtime/library").JsonValue | null;
        category: string;
        isActive: boolean;
    }>;
    updateTemplate(id: string, template: {
        name?: string;
        subject?: string;
        htmlTemplate?: string;
        textTemplate?: string;
        variables?: any;
        category?: string;
        isActive?: boolean;
    }): Promise<{
        name: string;
        id: string;
        subject: string;
        createdAt: Date;
        updatedAt: Date;
        htmlTemplate: string;
        textTemplate: string | null;
        variables: import("@prisma/client/runtime/library").JsonValue | null;
        category: string;
        isActive: boolean;
    }>;
    deleteTemplate(id: string): Promise<{
        name: string;
        id: string;
        subject: string;
        createdAt: Date;
        updatedAt: Date;
        htmlTemplate: string;
        textTemplate: string | null;
        variables: import("@prisma/client/runtime/library").JsonValue | null;
        category: string;
        isActive: boolean;
    }>;
    listTemplates(filters?: {
        category?: string;
        isActive?: boolean;
    }): Promise<{
        name: string;
        id: string;
        subject: string;
        createdAt: Date;
        updatedAt: Date;
        htmlTemplate: string;
        textTemplate: string | null;
        variables: import("@prisma/client/runtime/library").JsonValue | null;
        category: string;
        isActive: boolean;
    }[]>;
    loadTemplateFromFile(templateName: string, filePath: string): Promise<{
        name: string;
        id: string;
        subject: string;
        createdAt: Date;
        updatedAt: Date;
        htmlTemplate: string;
        textTemplate: string | null;
        variables: import("@prisma/client/runtime/library").JsonValue | null;
        category: string;
        isActive: boolean;
    }>;
    testTemplate(templateName: string, sampleData: TemplateData): Promise<{
        success: boolean;
        rendered: RenderedTemplate;
        sampleData: TemplateData;
        error?: undefined;
    } | {
        success: boolean;
        error: string;
        sampleData: TemplateData;
        rendered?: undefined;
    }>;
    getTemplateStats(): Promise<{
        total: number;
        active: number;
        inactive: number;
        byCategory: Record<string, number>;
    }>;
    cloneTemplate(id: string, newName: string): Promise<{
        name: string;
        id: string;
        subject: string;
        createdAt: Date;
        updatedAt: Date;
        htmlTemplate: string;
        textTemplate: string | null;
        variables: import("@prisma/client/runtime/library").JsonValue | null;
        category: string;
        isActive: boolean;
    }>;
}
//# sourceMappingURL=templateService.d.ts.map