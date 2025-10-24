/**
 * SMTP Provider Implementation
 */

import { createTransport, Transporter } from 'nodemailer';
import { EmailProvider, EmailData, EmailResult, ProviderStatus, ProviderConfig } from './EmailProvider';
// import { EmailLog, EmailStatus } from '@prisma/client';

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

export class SMTPProvider extends EmailProvider {
  override readonly name: string = 'smtp';
  override readonly type = 'SMTP' as const;
  private transporter!: Transporter;

  constructor(config: SMTPProviderConfig) {
    super('smtp', 'SMTP', config);
  }

  async initialize(_config: ProviderConfig): Promise<void> {
    try {
      this.transporter = createTransport({
        host: this.config['host'],
        port: this.config['port'],
        secure: this.config['secure'],
        auth: {
          user: this.config['user'],
          pass: this.config['password']
        },
        tls: this.config['tls'],
        connectionTimeout: this.config['connectionTimeout'] || 60000,
        greetingTimeout: this.config['greetingTimeout'] || 30000,
        socketTimeout: this.config['socketTimeout'] || 60000,
        pool: true,
        maxConnections: 5,
        maxMessages: 100,
        rateDelta: 1000,
        rateLimit: 5
      });

      this.isInitialized = true;
    } catch (error) {
      console.error('Failed to initialize SMTP provider:', error);
      this.isInitialized = false;
    }
  }

  async sendEmail(emailData: EmailData): Promise<EmailResult> {
    if (!this.isInitialized) {
      throw new Error('SMTP provider not initialized');
    }

    try {
      const mailOptions = {
        from: `${this.config['fromName']} <${this.config['fromEmail']}>`,
        to: emailData.to,
        subject: emailData.subject,
        html: emailData.htmlContent,
        text: emailData.textContent,
        replyTo: this.config['replyTo'],
        attachments: emailData.attachments,
        headers: {
          'X-Mailer': 'Email Service',
          'X-Priority': '3',
          'X-MSMail-Priority': 'Normal'
        }
      };

      const info = await this.transporter.sendMail(mailOptions);

      console.log('SMTP email sent successfully:', info.messageId);

      return {
        success: true,
        messageId: info.messageId || `smtp-${Date.now()}`,
        provider: this.name,
        timestamp: new Date(),
        metadata: {
          info: info,
          fromEmail: this.config['fromEmail'],
          toEmail: emailData.to
        }
      };
    } catch (error) {
      console.error('SMTP email sending failed:', error);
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
      await this.transporter.verify();
      console.log('SMTP connection verified successfully');
      return true;
    } catch (error) {
      console.error('SMTP connection verification failed:', error);
      return false;
    }
  }

  override isReady(): boolean {
    return this.isInitialized && this.config['host'].length > 0 && this.config['user'].length > 0;
  }

  getCapabilities() {
    return {
      supportsHtml: true,
      supportsText: true,
      supportsAttachments: true,
      supportsTracking: false,
      supportsTemplates: false,
      maxRecipients: 100,
      rateLimit: {
        perHour: 100,
        perDay: 1000
      }
    };
  }

  async getStatus(): Promise<ProviderStatus> {
    return {
      isConnected: this.isInitialized,
      isHealthy: this.isInitialized && this.config['user'].length > 0 && this.config['password'].length > 0,
      lastChecked: new Date()
    };
  }

  override updateConfig(newConfig: Partial<SMTPProviderConfig>): void {
    this.config = { ...this.config, ...newConfig };
    if (newConfig.host || newConfig.port || newConfig.user || newConfig.password) {
      this.initialize(newConfig as ProviderConfig);
    }
  }

  override getConfig(): SMTPProviderConfig {
    return { ...this.config } as SMTPProviderConfig;
  }

  validateConfig(config: ProviderConfig): boolean {
    const smtpConfig = config as SMTPProviderConfig;
    return !!(smtpConfig.host && smtpConfig.port && smtpConfig.user && smtpConfig.password && smtpConfig.fromEmail);
  }

  async testConnection(): Promise<boolean> {
    return this.verifyConnection();
  }

  async close(): Promise<void> {
    if (this.transporter) {
      this.transporter.close();
    }
  }
}