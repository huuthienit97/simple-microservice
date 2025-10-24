import { EmailProvider, EmailData, EmailResult, ProviderStatus, ProviderConfig } from './EmailProvider';
export interface SendGridProviderConfig {
    apiKey: string;
    fromEmail: string;
    fromName: string;
    replyTo?: string;
    trackOpens?: boolean;
    trackClicks?: boolean;
    sandboxMode?: boolean;
}
export declare class SendGridProvider extends EmailProvider {
    readonly name: string;
    readonly type: "SENDGRID";
    constructor(config: SendGridProviderConfig);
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
    updateConfig(newConfig: Partial<SendGridProviderConfig>): void;
    getConfig(): SendGridProviderConfig;
    validateConfig(config: ProviderConfig): boolean;
    testConnection(): Promise<boolean>;
}
//# sourceMappingURL=SendGridProvider.d.ts.map