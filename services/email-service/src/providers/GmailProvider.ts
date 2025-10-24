/**
 * Gmail Provider Implementation
 */

import * as nodemailer from 'nodemailer';
import { Transporter } from 'nodemailer';
import { EmailProvider, EmailData, EmailResult, ProviderStatus, ProviderConfig } from './EmailProvider';

export interface GmailConfig extends ProviderConfig {
  user: string;
  password: string; // App password
  fromName?: string;
}

export class GmailProvider extends EmailProvider {
  private transporter: Transporter | null = null;

  constructor(name: string, config: GmailConfig) {
    super(name, 'GMAIL', config);
  }

  /**
   * Initialize Gmail provider
   */
  async initialize(config: GmailConfig): Promise<void> {
    this.config = { ...this.config, ...config };
    
    if (!this.validateConfig(this.config as GmailConfig)) {
      throw new Error('Invalid Gmail configuration');
    }

    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: this.config['user'],
        pass: this.config['password']
      }
    });

    // Verify connection
    try {
      await this.transporter!.verify();
      this.isInitialized = true;
    } catch (error) {
      throw new Error(`Failed to initialize Gmail provider: ${this.formatError(error)}`);
    }
  }

  /**
   * Validate Gmail configuration
   */
  validateConfig(config: GmailConfig): boolean {
    if (!config.user || !config.password) {
      return false;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(config.user)) {
      return false;
    }

    return true;
  }

  /**
   * Send email via Gmail
   */
  async sendEmail(emailData: EmailData): Promise<EmailResult> {
    try {
      if (!this.isInitialized || !this.transporter) {
        throw new Error('Gmail provider not initialized');
      }

      this.validateEmailData(emailData);

      const mailOptions = {
        from: {
          name: emailData.fromName || this.config['fromName'] || 'Microservice App',
          address: emailData.from
        },
        to: {
          name: emailData.toName || '',
          address: emailData.to
        },
        subject: emailData.subject,
        html: emailData.htmlContent,
        text: emailData.textContent,
        attachments: emailData.attachments?.map(attachment => ({
          filename: attachment.filename,
          content: attachment.content,
          contentType: attachment.contentType,
          encoding: attachment.encoding,
          cid: attachment.cid
        }))
      };

      const result = await this.transporter.sendMail(mailOptions);

      return this.createSuccessResult(result.messageId, {
        response: result.response,
        accepted: result.accepted,
        rejected: result.rejected
      });
    } catch (error) {
      return this.createErrorResult(this.formatError(error));
    }
  }

  /**
   * Get provider status
   */
  async getStatus(): Promise<ProviderStatus> {
    try {
      if (!this.transporter) {
        return {
          isConnected: false,
          isHealthy: false,
          lastChecked: new Date(),
          error: 'Transporter not initialized'
        };
      }

      await this.transporter!.verify();
      
      return {
        isConnected: true,
        isHealthy: true,
        lastChecked: new Date()
      };
    } catch (error) {
      return {
        isConnected: false,
        isHealthy: false,
        lastChecked: new Date(),
        error: this.formatError(error)
      };
    }
  }

  /**
   * Test Gmail connection
   */
  async testConnection(): Promise<boolean> {
    try {
      if (!this.transporter) {
        return false;
      }

      await this.transporter!.verify();
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get Gmail configuration
   */
  getGmailConfig(): GmailConfig {
    return this.config as GmailConfig;
  }

  /**
   * Update Gmail configuration
   */
  async updateGmailConfig(config: Partial<GmailConfig>): Promise<void> {
    const newConfig = { ...this.config, ...config };
    
    if (!this.validateConfig(newConfig as GmailConfig)) {
      throw new Error('Invalid Gmail configuration');
    }

    this.config = newConfig;
    
    // Reinitialize with new config
    await this.initialize(newConfig as GmailConfig);
  }

  /**
   * Send test email
   */
  async sendTestEmail(to: string, toName?: string): Promise<EmailResult> {
    const testEmailData: EmailData = {
      to,
      ...(toName && { toName }),
      from: this.config['user'],
      fromName: this.config['fromName'] || 'Microservice App',
      subject: 'Test Email from Gmail Provider',
      htmlContent: `
        <h1>Test Email</h1>
        <p>This is a test email sent from the Gmail provider.</p>
        <p>Timestamp: ${new Date().toISOString()}</p>
      `,
      textContent: `
        Test Email
        
        This is a test email sent from the Gmail provider.
        
        Timestamp: ${new Date().toISOString()}
      `
    };

    return this.sendEmail(testEmailData);
  }

  /**
   * Get Gmail quota information
   */
  async getQuotaInfo(): Promise<{
    dailyLimit: number;
    sentToday: number;
    remaining: number;
  }> {
    // Gmail has a daily limit of 500 emails for free accounts
    // This is a simplified implementation
    return {
      dailyLimit: 500,
      sentToday: 0, // Would need to track this
      remaining: 500
    };
  }
}
