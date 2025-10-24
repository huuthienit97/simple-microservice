import { EmailProvider, ProviderConfig } from './EmailProvider';
export type ProviderType = 'GMAIL' | 'SENDGRID' | 'AWS_SES' | 'SMTP' | 'MOCK';
export declare class ProviderFactory {
    static createProvider(type: ProviderType, name: string, config: ProviderConfig): EmailProvider;
    static createProviderFromConfig(providerConfig: {
        name: string;
        type: ProviderType;
        config: ProviderConfig;
    }): EmailProvider;
    static getAvailableTypes(): ProviderType[];
    static isValidType(type: string): type is ProviderType;
    static getProviderType(type: string): ProviderType;
    static createProviders(providersConfig: Array<{
        name: string;
        type: ProviderType;
        config: ProviderConfig;
    }>): Map<string, EmailProvider>;
    static getProviderClass(type: ProviderType): any;
    static isProviderAvailable(type: ProviderType): boolean;
    static getProviderCapabilities(type: ProviderType): {
        supportsHtml: boolean;
        supportsText: boolean;
        supportsAttachments: boolean;
        supportsTemplates: boolean;
        supportsTracking: boolean;
        supportsBulk: boolean;
    };
}
//# sourceMappingURL=ProviderFactory.d.ts.map