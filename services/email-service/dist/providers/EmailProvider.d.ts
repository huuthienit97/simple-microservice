export interface EmailData {
    to: string;
    toName?: string;
    from: string;
    fromName?: string;
    subject: string;
    htmlContent: string;
    textContent?: string;
    attachments?: EmailAttachment[];
    metadata?: Record<string, any>;
}
export interface EmailAttachment {
    filename: string;
    content: Buffer | string;
    contentType?: string;
    encoding?: string;
    cid?: string;
}
export interface EmailResult {
    success: boolean;
    messageId?: string;
    error?: string;
    provider: string;
    timestamp: Date;
    metadata?: Record<string, any>;
}
export interface ProviderStatus {
    isConnected: boolean;
    isHealthy: boolean;
    lastChecked: Date;
    error?: string;
}
export interface ProviderConfig {
    [key: string]: any;
}
export declare abstract class EmailProvider {
    readonly name: string;
    readonly type: string;
    protected config: ProviderConfig;
    protected isInitialized: boolean;
    constructor(name: string, type: string, config: ProviderConfig);
    abstract initialize(config: ProviderConfig): Promise<void>;
    abstract validateConfig(config: ProviderConfig): boolean;
    abstract sendEmail(emailData: EmailData): Promise<EmailResult>;
    abstract getStatus(): Promise<ProviderStatus>;
    abstract testConnection(): Promise<boolean>;
    getConfig(): ProviderConfig;
    updateConfig(config: ProviderConfig): void;
    isReady(): boolean;
    getName(): string;
    getType(): string;
    protected validateEmailData(emailData: EmailData): void;
    protected formatError(error: any): string;
    protected createSuccessResult(messageId: string, metadata?: Record<string, any>): EmailResult;
    protected createErrorResult(error: string, metadata?: Record<string, any>): EmailResult;
}
//# sourceMappingURL=EmailProvider.d.ts.map