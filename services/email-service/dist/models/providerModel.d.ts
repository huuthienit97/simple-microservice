import { PrismaClient, EmailProvider, EmailProviderType } from '@prisma/client';
export interface ProviderData {
    name: string;
    type: EmailProviderType;
    config: any;
    isActive?: boolean;
    priority?: number;
    maxEmailsPerHour?: number;
    maxEmailsPerDay?: number;
}
export interface ProviderStats {
    total: number;
    active: number;
    inactive: number;
    byType: Record<string, number>;
    usageStats: Array<{
        provider: EmailProvider;
        emailsSent: number;
        successRate: number;
    }>;
}
export interface ProviderUsage {
    providerName: string;
    emailsSent: number;
    emailsDelivered: number;
    emailsFailed: number;
    successRate: number;
    averageDeliveryTime: number;
}
export declare class ProviderModel {
    private prisma;
    constructor(prisma: PrismaClient);
    createProvider(data: ProviderData): Promise<EmailProvider>;
    getProviderById(id: string): Promise<EmailProvider | null>;
    getProviderByName(name: string): Promise<EmailProvider | null>;
    getActiveProvider(): Promise<EmailProvider | null>;
    updateProvider(id: string, data: Partial<ProviderData>): Promise<EmailProvider>;
    deleteProvider(id: string): Promise<EmailProvider>;
    listProviders(): Promise<EmailProvider[]>;
    activateProvider(id: string): Promise<EmailProvider>;
    deactivateProvider(id: string): Promise<EmailProvider>;
    getProviderStats(): Promise<ProviderStats>;
    getProviderUsageStats(): Promise<Array<{
        provider: EmailProvider;
        emailsSent: number;
        successRate: number;
    }>>;
    getProviderUsageByPeriod(providerName: string, startDate: Date, endDate: Date): Promise<ProviderUsage>;
    updateProviderConfig(id: string, config: any): Promise<EmailProvider>;
    getProvidersByType(type: EmailProviderType): Promise<EmailProvider[]>;
    getBackupProviders(): Promise<EmailProvider[]>;
    updateProviderPriority(id: string, priority: number): Promise<EmailProvider>;
    getProviderRateLimits(providerName: string): Promise<{
        maxEmailsPerHour: number;
        maxEmailsPerDay: number;
    }>;
    updateProviderRateLimits(id: string, maxEmailsPerHour: number, maxEmailsPerDay: number): Promise<EmailProvider>;
    isProviderNameUnique(name: string, excludeId?: string): Promise<boolean>;
    getProviderHealthStatus(providerName: string): Promise<{
        isHealthy: boolean;
        lastActivity?: Date;
        errorRate: number;
    }>;
}
//# sourceMappingURL=providerModel.d.ts.map