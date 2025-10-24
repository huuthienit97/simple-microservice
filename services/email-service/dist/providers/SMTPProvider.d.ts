import { EmailProvider, EmailData, EmailResult, ProviderStatus, ProviderConfig } from './EmailProvider';
export interface SMTPProviderConfig {
    host: string;
    port: number;
    secure: boolean;
    user: string;
    password: string;
    fromEmail: string;
    fromName: string;
    replyTo?: string;
    tls?: {
        rejectUnauthorized?: boolean;
        ciphers?: string;
    };
    connectionTimeout?: number;
    greetingTimeout?: number;
    socketTimeout?: number;
}
export declare class SMTPProvider extends EmailProvider {
    readonly name: string;
    readonly type: "SMTP";
    private transporter;
    constructor(config: SMTPProviderConfig);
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
    updateConfig(newConfig: Partial<SMTPProviderConfig>): void;
    getConfig(): SMTPProviderConfig;
    validateConfig(config: ProviderConfig): boolean;
    testConnection(): Promise<boolean>;
    close(): Promise<void>;
}
//# sourceMappingURL=SMTPProvider.d.ts.map