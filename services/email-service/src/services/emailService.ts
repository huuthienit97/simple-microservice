/**
 * Core Email Service
 */

import { EmailData, EmailResult } from '../providers/EmailProvider';
import { EmailModel } from '../models/emailModel';
import { TemplateService } from './templateService';
import { ProviderService } from './providerService';
import { RateLimitService } from './rateLimitService';

export interface SendEmailOptions {
  to: string;
  toName?: string;
  from?: string;
  fromName?: string;
  subject: string;
  htmlContent?: string;
  textContent?: string;
  templateName?: string;
  templateData?: any;
  attachments?: any[];
  priority?: number;
  scheduledAt?: Date;
  metadata?: any;
}

export interface BulkEmailOptions {
  emails: SendEmailOptions[];
  batchSize?: number;
  delayBetweenBatches?: number;
}

export interface EmailStatus {
  id: string;
  status: string;
  provider: string;
  sentAt?: Date;
  deliveredAt?: Date;
  errorMessage?: string;
  retryCount: number;
  maxRetries: number;
}

export class EmailService {
  private emailModel: EmailModel;
  private templateService: TemplateService;
  private providerService: ProviderService;
  private rateLimitService: RateLimitService;

  constructor(
    emailModel: EmailModel,
    templateService: TemplateService,
    providerService: ProviderService,
    rateLimitService: RateLimitService
  ) {
    this.emailModel = emailModel;
    this.templateService = templateService;
    this.providerService = providerService;
    this.rateLimitService = rateLimitService;
  }

  /**
   * Send single email
   */
  async sendEmail(options: SendEmailOptions): Promise<EmailResult> {
    try {
      // Check rate limits
      const canSend = await this.rateLimitService.checkRateLimit(options.to);
      if (!canSend) {
        throw new Error('Rate limit exceeded for this email address');
      }

      // Get active provider
      const provider = await this.providerService.getActiveProvider();
      if (!provider) {
        throw new Error('No active email provider available');
      }

      // Prepare email data
      let emailData: EmailData;

      if (options.templateName) {
        // Render template
        const rendered = await this.templateService.renderTemplate(
          options.templateName,
          options.templateData || {}
        );

        emailData = {
          to: options.to,
          ...(options.toName && { toName: options.toName }),
          from: options.from || (provider as any).config['fromEmail'] || 'noreply@example.com',
          ...(options.fromName && { fromName: options.fromName }),
          subject: rendered.subject,
          htmlContent: rendered.html,
          textContent: rendered.text,
          attachments: options.attachments,
          metadata: options.metadata
        };
      } else {
        // Direct email content
        if (!options.htmlContent && !options.textContent) {
          throw new Error('Either templateName or htmlContent/textContent must be provided');
        }

        emailData = {
          to: options.to,
          ...(options.toName && { toName: options.toName }),
          from: options.from || (provider as any).config['fromEmail'] || 'noreply@example.com',
          ...(options.fromName && { fromName: options.fromName }),
          subject: options.subject,
          htmlContent: options.htmlContent || '',
          textContent: options.textContent,
          attachments: options.attachments,
          metadata: options.metadata
        };
      }

      // Create queue entry
      const queueEntry = await this.emailModel.createQueueEntry({
        toEmail: emailData.to,
        toName: emailData.toName || undefined,
        fromEmail: emailData.from,
        fromName: emailData.fromName || undefined,
        subject: emailData.subject,
        htmlContent: emailData.htmlContent,
        textContent: emailData.textContent,
        providerName: provider.name,
        priority: options.priority || 3,
        scheduledAt: options.scheduledAt,
        metadata: emailData.metadata
      });

      // Send email immediately if not scheduled
      if (!options.scheduledAt) {
        const result = await this.providerService.sendWithProvider(provider.name, emailData);
        
        // Update queue status
        await this.emailModel.updateQueueStatus(queueEntry.id, result.success ? 'SENT' : 'FAILED', result.error);
        
        // Create log entry
        await this.emailModel.createLogEntry({
          queueId: queueEntry.id,
          providerName: provider.name,
          messageId: result.messageId || undefined,
          toEmail: emailData.to,
          subject: emailData.subject,
          status: result.success ? 'SENT' : 'FAILED',
          sentAt: result.success ? new Date() : undefined,
          errorMessage: result.error,
          metadata: result.metadata
        });

        // Update rate limit counter
        await this.rateLimitService.incrementCounter(options.to);

        return result;
      }

      // Return success for scheduled emails
      return {
        success: true,
        messageId: queueEntry.id,
        provider: provider.name,
        timestamp: new Date(),
        metadata: { scheduled: true, scheduledAt: options.scheduledAt }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        provider: 'unknown',
        timestamp: new Date()
      };
    }
  }

  /**
   * Send bulk emails
   */
  async sendBulkEmail(options: BulkEmailOptions): Promise<EmailResult[]> {
    const results: EmailResult[] = [];
    const batchSize = options.batchSize || 10;
    const delay = options.delayBetweenBatches || 1000;

    // Process emails in batches
    for (let i = 0; i < options.emails.length; i += batchSize) {
      const batch = options.emails.slice(i, i + batchSize);
      
      // Process batch in parallel
      const batchPromises = batch.map(emailOptions => this.sendEmail(emailOptions));
      const batchResults = await Promise.all(batchPromises);
      
      results.push(...batchResults);

      // Add delay between batches if not the last batch
      if (i + batchSize < options.emails.length) {
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    return results;
  }

  /**
   * Send email using template
   */
  async sendTemplateEmail(
    templateName: string,
    templateData: any,
    to: string,
    toName?: string,
    options?: Partial<SendEmailOptions>
  ): Promise<EmailResult> {
    return this.sendEmail({
      ...options,
      to,
      ...(toName && { toName }),
      templateName,
      templateData,
      subject: options?.subject || 'Email from Microservice'
    });
  }

  /**
   * Schedule email for later sending
   */
  async scheduleEmail(
    options: SendEmailOptions,
    scheduledAt: Date
  ): Promise<EmailResult> {
    return this.sendEmail({
      ...options,
      scheduledAt
    });
  }

  /**
   * Cancel scheduled email
   */
  async cancelEmail(queueId: string): Promise<boolean> {
    try {
      await this.emailModel.cancelEmail(queueId);
      return true;
    } catch (error) {
      console.error('Failed to cancel email:', error);
      return false;
    }
  }

  /**
   * Retry failed email
   */
  async retryFailedEmail(queueId: string): Promise<EmailResult> {
    try {
      const queueEntry = await this.emailModel.getQueueEntry(queueId);
      if (!queueEntry) {
        throw new Error('Email not found');
      }

      if (queueEntry.status !== 'FAILED') {
        throw new Error('Email is not in failed state');
      }

      if (queueEntry.retryCount >= queueEntry.maxRetries) {
        throw new Error('Maximum retry attempts exceeded');
      }

      // Increment retry count
      await this.emailModel.incrementRetryCount(queueId);

      // Get provider
      const provider = this.providerService.getProviderByName(queueEntry.providerName);
      if (!provider) {
        throw new Error('Provider not found');
      }

      // Prepare email data
      const emailData: EmailData = {
        to: queueEntry.toEmail,
        toName: queueEntry.toName || undefined,
        from: queueEntry.fromEmail,
        fromName: queueEntry.fromName || undefined,
        subject: queueEntry.subject,
        htmlContent: queueEntry.htmlContent,
        textContent: queueEntry.textContent || undefined,
        metadata: queueEntry.metadata as Record<string, any> || undefined
      };

      // Send email
      const result = await this.providerService.sendWithProvider(provider.name, emailData);
      
      // Update queue status
      await this.emailModel.updateQueueStatus(queueId, result.success ? 'SENT' : 'FAILED', result.error);
      
      // Create log entry
      await this.emailModel.createLogEntry({
        queueId,
        providerName: provider.name,
        messageId: result.messageId,
        toEmail: emailData.to,
        subject: emailData.subject,
        status: result.success ? 'SENT' : 'FAILED',
        sentAt: result.success ? new Date() : undefined,
        errorMessage: result.error,
        metadata: result.metadata
      });

      return result;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        provider: 'unknown',
        timestamp: new Date()
      };
    }
  }

  /**
   * Get email status
   */
  async getEmailStatus(queueId: string): Promise<EmailStatus | null> {
    try {
      const queueEntry = await this.emailModel.getQueueEntry(queueId);
      if (!queueEntry) {
        return null;
      }

      return {
        id: queueEntry.id,
        status: queueEntry.status,
        provider: queueEntry.providerName,
        sentAt: queueEntry.sentAt || undefined,
        deliveredAt: undefined, // Will be populated by tracking service
        errorMessage: queueEntry.errorMessage || undefined,
        retryCount: queueEntry.retryCount,
        maxRetries: queueEntry.maxRetries
      };
    } catch (error) {
      console.error('Failed to get email status:', error);
      return null;
    }
  }

  /**
   * Get email delivery statistics
   */
  async getDeliveryStats(providerName?: string, days: number = 30): Promise<any> {
    return this.emailModel.getDeliveryStats(providerName, days);
  }

  /**
   * Get queue statistics
   */
  async getQueueStats(): Promise<any> {
    return this.emailModel.getQueueStats();
  }

  /**
   * Cleanup old records
   */
  async cleanupOldRecords(): Promise<{
    queueEntries: number;
    logEntries: number;
  }> {
    const [queueEntries, logEntries] = await Promise.all([
      this.emailModel.cleanupOldEntries(7), // Keep queue entries for 7 days
      this.emailModel.cleanupOldLogs(90)    // Keep log entries for 90 days
    ]);

    return { queueEntries, logEntries };
  }
}
