import { EmailProvider, EmailData, EmailResult, ProviderConfig } from '../providers/EmailProvider';
import { ProviderType } from '../providers/ProviderFactory';
import { ProviderModel } from '../models/providerModel';
import { EmailModel } from '../models/emailModel';
export interface ProviderInfo {
    id: string;
    name: string;
    type: string;
    isActive: boolean;
    priority: number;
    isHealthy: boolean;
    lastChecked: Date;
    error?: string;
}
export interface ProviderStats {
    emailsSent: number;
    emailsDelivered: number;
    emailsFailed: number;
    successRate: number;
    averageDeliveryTime: number;
    lastActivity?: Date;
}
export declare class ProviderService {
    private providerModel;
    private emailModel;
    private providers;
    private activeProvider;
    constructor(providerModel: ProviderModel, emailModel: EmailModel);
    initializeProviders(): Promise<void>;
    getActiveProvider(): EmailProvider | null;
    getProvider(name: string): EmailProvider | null;
    getProviderByName(name: string): EmailProvider | null;
    getAllProviders(): Map<string, EmailProvider>;
    switchProvider(name: string): Promise<boolean>;
    sendWithProvider(providerName: string, emailData: EmailData): Promise<EmailResult>;
    sendWithFallback(emailData: EmailData): Promise<EmailResult>;
    validateProviderConfig(providerName: string, config: ProviderConfig): Promise<boolean>;
    testProvider(providerName: string): Promise<boolean>;
    getProviderStats(providerName: string): Promise<ProviderStats>;
    getAllProviderInfo(): Promise<ProviderInfo[]>;
    addProvider(name: string, type: ProviderType, config: ProviderConfig, priority?: number): Promise<boolean>;
    removeProvider(name: string): Promise<boolean>;
    updateProviderConfig(name: string, config: ProviderConfig): Promise<boolean>;
    private getProviderPriority;
    healthCheckAllProviders(): Promise<Map<string, boolean>>;
    getProviderCapabilities(providerName: string): any;
}
//# sourceMappingURL=providerService.d.ts.map