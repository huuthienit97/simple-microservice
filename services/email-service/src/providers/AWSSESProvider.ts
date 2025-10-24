/**
 * AWS SES Provider Implementation
 */

import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';
import { EmailProvider, EmailData, EmailResult, ProviderStatus, ProviderConfig } from './EmailProvider';
// import { EmailLog, EmailStatus } from '@prisma/client';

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

export class AWSSESProvider extends EmailProvider {
  override readonly name: string = 'aws-ses';
  override readonly type = 'AWS_SES' as const;
  private sesClient!: SESClient;

  constructor(config: AWSSESProviderConfig) {
    super('aws-ses', 'AWS_SES', config);
  }

  async initialize(_config: ProviderConfig): Promise<void> {
    try {
      this.sesClient = new SESClient({
        region: this.config['region'],
        credentials: {
          accessKeyId: this.config['accessKeyId'],
          secretAccessKey: this.config['secretAccessKey']
        }
      });
      this.isInitialized = true;
    } catch (error) {
      console.error('Failed to initialize AWS SES provider:', error);
      this.isInitialized = false;
    }
  }

  async sendEmail(emailData: EmailData): Promise<EmailResult> {
    if (!this.isInitialized) {
      throw new Error('AWS SES provider not initialized');
    }

    try {
      const command = new SendEmailCommand({
        Source: `${this.config['fromName']} <${this.config['fromEmail']}>`,
        Destination: {
          ToAddresses: [emailData.to]
        },
        Message: {
          Subject: {
            Data: emailData.subject,
            Charset: 'UTF-8'
          },
          Body: {
            Html: {
              Data: emailData.htmlContent,
              Charset: 'UTF-8'
            },
            Text: emailData.textContent ? {
              Data: emailData.textContent,
              Charset: 'UTF-8'
            } : undefined
          }
        },
        ReplyToAddresses: this.config['replyTo'] ? [this.config['replyTo']] : undefined,
        ReturnPath: this.config['returnPath'],
        ConfigurationSetName: this.config['configurationSet'],
        Tags: [
          {
            Name: 'Service',
            Value: 'email-service'
          },
          {
            Name: 'Environment',
            Value: process.env['NODE_ENV'] || 'development'
          }
        ]
      });

      const response = await this.sesClient.send(command);

      console.log('AWS SES email sent successfully:', response);

      return {
        success: true,
        messageId: response.MessageId || `ses-${Date.now()}`,
        provider: this.name,
        timestamp: new Date(),
        metadata: {
          response: response,
          fromEmail: this.config['fromEmail'],
          toEmail: emailData.to
        }
      };
    } catch (error) {
      console.error('AWS SES email sending failed:', error);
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
      // Test connection by getting account attributes
      const command = new (require('@aws-sdk/client-ses').GetAccountAttributesCommand)();
      await this.sesClient.send(command);
      return true;
    } catch (error) {
      console.error('AWS SES connection verification failed:', error);
      return false;
    }
  }

  override isReady(): boolean {
    return this.isInitialized && this.config['accessKeyId'].length > 0 && this.config['secretAccessKey'].length > 0;
  }

  getCapabilities() {
    return {
      supportsHtml: true,
      supportsText: true,
      supportsAttachments: false, // SES doesn't support attachments in basic mode
      supportsTracking: false,
      supportsTemplates: false,
      maxRecipients: 50,
      rateLimit: {
        perHour: 200,
        perDay: 20000
      }
    };
  }

  async getStatus(): Promise<ProviderStatus> {
    return {
      isConnected: this.isInitialized,
      isHealthy: this.isInitialized && this.config['accessKeyId'].length > 0 && this.config['secretAccessKey'].length > 0,
      lastChecked: new Date()
    };
  }

  override updateConfig(newConfig: Partial<AWSSESProviderConfig>): void {
    this.config = { ...this.config, ...newConfig };
    if (newConfig.accessKeyId || newConfig.secretAccessKey || newConfig.region) {
      this.initialize(newConfig as ProviderConfig);
    }
  }

  override getConfig(): AWSSESProviderConfig {
    return { ...this.config } as AWSSESProviderConfig;
  }

  validateConfig(config: ProviderConfig): boolean {
    const awsConfig = config as AWSSESProviderConfig;
    return !!(awsConfig.accessKeyId && awsConfig.secretAccessKey && awsConfig.region && awsConfig.fromEmail);
  }

  async testConnection(): Promise<boolean> {
    return this.verifyConnection();
  }
}