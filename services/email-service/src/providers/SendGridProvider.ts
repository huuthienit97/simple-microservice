/**
 * SendGrid Provider Implementation
 */

import sgMail from '@sendgrid/mail';
import { EmailProvider, EmailData, EmailResult, ProviderStatus, ProviderConfig } from './EmailProvider';
// import { EmailLog, EmailStatus } from '@prisma/client';

export interface SendGridProviderConfig {
  apiKey: string;
  fromEmail: string;
  fromName: string;
  replyTo?: string;
  trackOpens?: boolean;
  trackClicks?: boolean;
  sandboxMode?: boolean;
}

export class SendGridProvider extends EmailProvider {
  override readonly name: string = 'sendgrid';
  override readonly type = 'SENDGRID' as const;

  constructor(config: SendGridProviderConfig) {
    super('sendgrid', 'SENDGRID', config);
  }

  async initialize(_config: ProviderConfig): Promise<void> {
    try {
      sgMail.setApiKey(this.config['apiKey']);
      this.isInitialized = true;
    } catch (error) {
      console.error('Failed to initialize SendGrid provider:', error);
      this.isInitialized = false;
    }
  }

  async sendEmail(emailData: EmailData): Promise<EmailResult> {
    if (!this.isInitialized) {
      throw new Error('SendGrid provider not initialized');
    }

    try {
      const msg = {
        to: emailData.to,
        from: {
          email: this.config['fromEmail'],
          name: this.config['fromName']
        },
        subject: emailData.subject,
        html: emailData.htmlContent,
        text: emailData.textContent,
        replyTo: this.config['replyTo'],
        attachments: emailData.attachments?.map(attachment => ({
          content: (attachment.content instanceof Buffer) ? attachment.content.toString('base64') : attachment.content,
          filename: attachment.filename,
          type: attachment.contentType,
          disposition: 'attachment',
          contentId: attachment.cid
        })) || undefined,
        trackingSettings: {
          openTracking: {
            enable: this.config['trackOpens'] || false
          },
          clickTracking: {
            enable: this.config['trackClicks'] || false
          }
        },
        sandboxMode: this.config['sandboxMode'] || false
      };

      const [response] = await sgMail.send(msg as any);

      console.log('SendGrid email sent successfully:', response);

      return {
        success: true,
        messageId: response.headers['x-message-id'] || `sg-${Date.now()}`,
        provider: this.name,
        timestamp: new Date(),
        metadata: {
          response: response,
          fromEmail: this.config['fromEmail'],
          toEmail: emailData.to
        }
      };
    } catch (error) {
      console.error('SendGrid email sending failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        provider: this.name,
        timestamp: new Date()
      };
    }
  }

  async verifyConnection(): Promise<boolean> {
    if (!this.isInitialized) {
      return false;
    }

    try {
      // SendGrid doesn't have a direct connection test, so we'll try to get account info
      // For now, we'll just check if the API key is set
      return this.config['apiKey'].length > 0;
    } catch (error) {
      console.error('SendGrid connection verification failed:', error);
      return false;
    }
  }

  override isReady(): boolean {
    return this.isInitialized && this.config['apiKey'].length > 0;
  }

  getCapabilities() {
    return {
      supportsHtml: true,
      supportsText: true,
      supportsAttachments: true,
      supportsTracking: true,
      supportsTemplates: true,
      maxRecipients: 1000,
      rateLimit: {
        perHour: 1000,
        perDay: 100000
      }
    };
  }

  async getStatus(): Promise<ProviderStatus> {
    return {
      isConnected: this.isInitialized,
      isHealthy: this.isInitialized && this.config['apiKey'].length > 0,
      lastChecked: new Date()
    };
  }

  override updateConfig(newConfig: Partial<SendGridProviderConfig>): void {
    this.config = { ...this.config, ...newConfig };
    if (newConfig.apiKey) {
      this.initialize(newConfig as ProviderConfig);
    }
  }

  override getConfig(): SendGridProviderConfig {
    return { ...this.config } as SendGridProviderConfig;
  }

  validateConfig(config: ProviderConfig): boolean {
    const sgConfig = config as SendGridProviderConfig;
    return !!(sgConfig.apiKey && sgConfig.fromEmail);
  }

  async testConnection(): Promise<boolean> {
    return this.verifyConnection();
  }
}