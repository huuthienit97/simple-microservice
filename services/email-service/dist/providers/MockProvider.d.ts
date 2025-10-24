import { EmailProvider, EmailData, EmailResult, ProviderStatus, ProviderConfig } from './EmailProvider';
export declare class MockProvider extends EmailProvider {
    private sentEmails;
    private shouldFail;
    private failMessage;
    constructor(config?: ProviderConfig);
    initialize(config: ProviderConfig): Promise<void>;
    validateConfig(_config: ProviderConfig): boolean;
    sendEmail(emailData: EmailData): Promise<EmailResult>;
    getStatus(): Promise<ProviderStatus>;
    testConnection(): Promise<boolean>;
    getSentEmails(): EmailData[];
    getSentEmailsCount(): number;
    clearSentEmails(): void;
    setFailureMode(shouldFail: boolean, message?: string): void;
    getEmailsByRecipient(to: string): EmailData[];
    getEmailsBySubject(subject: string): EmailData[];
    wasEmailSentTo(to: string): boolean;
    wasEmailSentWithSubject(subject: string): boolean;
    getLastSentEmail(): EmailData | null;
    reset(): void;
}
//# sourceMappingURL=MockProvider.d.ts.map