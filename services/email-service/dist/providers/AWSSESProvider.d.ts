import { EmailProvider, EmailData, EmailResult, ProviderStatus, ProviderConfig } from './EmailProvider';
export interface AWSSESProviderConfig {
    accessKeyId: string;
    secretAccessKey: string;
    region: string;
    fromEmail: string;
    fromName: string;
    replyTo?: string;
    configurationSet?: string;
    returnPath?: string;
}
export declare class AWSSESProvider extends EmailProvider {
    readonly name: string;
    readonly type: "AWS_SES";
    private sesClient;
    constructor(config: AWSSESProviderConfig);
    initialize(_config: ProviderConfig): Promise<void>;
    sendEmail(emailData: EmailData): Promise<EmailResult>;
    verifyConnection(): Promise<boolean>;
    isReady(): boolean;
    getCapabilities(): {
        supportsHtml: boolean;
        supportsText: boolean;
        supportsAttachments: boolean;
        supportsTracking: boolean;
        supportsTemplates: boolean;
        maxRecipients: number;
        rateLimit: {
            perHour: number;
            perDay: number;
        };
    };
    getStatus(): Promise<ProviderStatus>;
    updateConfig(newConfig: Partial<AWSSESProviderConfig>): void;
    getConfig(): AWSSESProviderConfig;
    validateConfig(config: ProviderConfig): boolean;
    testConnection(): Promise<boolean>;
}
//# sourceMappingURL=AWSSESProvider.d.ts.map