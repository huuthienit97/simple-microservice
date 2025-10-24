/**
 * Mock Email Provider for Testing
 */

import { EmailProvider, EmailData, EmailResult, ProviderStatus, ProviderConfig } from './EmailProvider';

export class MockProvider extends EmailProvider {
  private sentEmails: EmailData[] = [];
  private shouldFail: boolean = false;
  private failMessage: string = 'Mock provider failure';

  constructor(config: ProviderConfig = {}) {
    super('mock', 'MOCK', config);
  }

  /**
   * Initialize mock provider
   */
  async initialize(config: ProviderConfig): Promise<void> {
    this.config = { ...this.config, ...config };
    this.isInitialized = true;
  }

  /**
   * Validate mock provider configuration
   */
  validateConfig(_config: ProviderConfig): boolean {
    // Mock provider accepts any configuration
    return true;
  }

  /**
   * Send email (mock implementation)
   */
  async sendEmail(emailData: EmailData): Promise<EmailResult> {
    try {
      this.validateEmailData(emailData);

      if (this.shouldFail) {
        return this.createErrorResult(this.failMessage);
      }

      // Store email in memory for testing
      this.sentEmails.push({ ...emailData });

      // Simulate async operation
      await new Promise(resolve => setTimeout(resolve, 100));

      const messageId = `mock_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      return this.createSuccessResult(messageId, {
        stored: true,
        totalSent: this.sentEmails.length
      });
    } catch (error) {
      return this.createErrorResult(this.formatError(error));
    }
  }

  /**
   * Get provider status
   */
  async getStatus(): Promise<ProviderStatus> {
    return {
      isConnected: true,
      isHealthy: !this.shouldFail,
      lastChecked: new Date(),
      ...(this.shouldFail && { error: this.failMessage })
    };
  }

  /**
   * Test provider connection
   */
  async testConnection(): Promise<boolean> {
    return !this.shouldFail;
  }

  /**
   * Get all sent emails (for testing)
   */
  getSentEmails(): EmailData[] {
    return [...this.sentEmails];
  }

  /**
   * Get sent emails count
   */
  getSentEmailsCount(): number {
    return this.sentEmails.length;
  }

  /**
   * Clear sent emails (for testing)
   */
  clearSentEmails(): void {
    this.sentEmails = [];
  }

  /**
   * Set failure mode (for testing)
   */
  setFailureMode(shouldFail: boolean, message: string = 'Mock provider failure'): void {
    this.shouldFail = shouldFail;
    this.failMessage = message;
  }

  /**
   * Get emails by recipient
   */
  getEmailsByRecipient(to: string): EmailData[] {
    return this.sentEmails.filter(email => email.to === to);
  }

  /**
   * Get emails by subject
   */
  getEmailsBySubject(subject: string): EmailData[] {
    return this.sentEmails.filter(email => email.subject === subject);
  }

  /**
   * Check if email was sent to recipient
   */
  wasEmailSentTo(to: string): boolean {
    return this.sentEmails.some(email => email.to === to);
  }

  /**
   * Check if email with subject was sent
   */
  wasEmailSentWithSubject(subject: string): boolean {
    return this.sentEmails.some(email => email.subject === subject);
  }

  /**
   * Get last sent email
   */
  getLastSentEmail(): EmailData | null {
    return this.sentEmails.length > 0 ? this.sentEmails[this.sentEmails.length - 1] || null : null;
  }

  /**
   * Reset provider state
   */
  reset(): void {
    this.sentEmails = [];
    this.shouldFail = false;
    this.failMessage = 'Mock provider failure';
    this.isInitialized = false;
  }
}
