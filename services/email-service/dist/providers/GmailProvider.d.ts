import { EmailProvider, EmailData, EmailResult, ProviderStatus, ProviderConfig } from './EmailProvider';
export interface GmailConfig extends ProviderConfig {
    user: string;
    password: string;
    fromName?: string;
}
export declare class GmailProvider extends EmailProvider {
    private transporter;
    constructor(name: string, config: GmailConfig);
    initialize(config: GmailConfig): Promise<void>;
    validateConfig(config: GmailConfig): boolean;
    sendEmail(emailData: EmailData): Promise<EmailResult>;
    getStatus(): Promise<ProviderStatus>;
    testConnection(): Promise<boolean>;
    getGmailConfig(): GmailConfig;
    updateGmailConfig(config: Partial<GmailConfig>): Promise<void>;
    sendTestEmail(to: string, toName?: string): Promise<EmailResult>;
    getQuotaInfo(): Promise<{
        dailyLimit: number;
        sentToday: number;
        remaining: number;
    }>;
}
//# sourceMappingURL=GmailProvider.d.ts.map