/**
 * Queue Service for email processing
 */

import { EmailModel } from '../models/emailModel';
import { ProviderService } from './providerService';
import { EmailData, EmailResult } from '../providers/EmailProvider';

export interface QueueConfig {
  processInterval: number;
  maxRetries: number;
  retryDelay: number;
  batchSize: number;
  maxConcurrent: number;
}

export interface QueueStats {
  total: number;
  pending: number;
  processing: number;
  sent: number;
  failed: number;
  cancelled: number;
  byProvider: Record<string, number>;
  byPriority: Record<number, number>;
}

export interface ProcessingResult {
  processed: number;
  successful: number;
  failed: number;
  errors: string[];
}

export class QueueService {
  private emailModel: EmailModel;
  private providerService: ProviderService;
  private config: QueueConfig;
  private isProcessing: boolean = false;
  private processingInterval: NodeJS.Timeout | null = null;

  constructor(
    emailModel: EmailModel,
    providerService: ProviderService,
    config: QueueConfig
  ) {
    this.emailModel = emailModel;
    this.providerService = providerService;
    this.config = config;
  }

  /**
   * Start queue processing
   */
  startProcessing(): void {
    if (this.isProcessing) {
      console.log('Queue processing is already running');
      return;
    }

    this.isProcessing = true;
    console.log(`Starting queue processing with interval: ${this.config.processInterval}ms`);

    this.processingInterval = setInterval(async () => {
      try {
        await this.processQueue();
      } catch (error) {
        console.error('Queue processing error:', error);
      }
    }, this.config.processInterval);
  }

  /**
   * Stop queue processing
   */
  stopProcessing(): void {
    if (this.processingInterval) {
      clearInterval(this.processingInterval);
      this.processingInterval = null;
    }
    this.isProcessing = false;
    console.log('Queue processing stopped');
  }

  /**
   * Process email queue
   */
  async processQueue(): Promise<ProcessingResult> {
    const result: ProcessingResult = {
      processed: 0,
      successful: 0,
      failed: 0,
      errors: []
    };

    try {
      // Get pending emails with timeout
      const pendingEmails = await Promise.race([
        this.emailModel.getPendingEmails(this.config.batchSize),
        new Promise<never>((_, reject) => 
          setTimeout(() => reject(new Error('Database query timeout')), 10000)
        )
      ]);
      
      if (pendingEmails.length === 0) {
        return result;
      }

      console.log(`Processing ${pendingEmails.length} emails from queue`);

      // Process emails sequentially to avoid connection pool issues
      for (const email of pendingEmails) {
        try {
          const emailResult = await this.processEmail(email);
          result.processed++;
          
          if (emailResult.success) {
            result.successful++;
          } else {
            result.failed++;
            result.errors.push(`Email ${email.id}: ${emailResult.error}`);
          }
        } catch (error) {
          result.processed++;
          result.failed++;
          result.errors.push(`Email ${email.id}: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }

      console.log(`Queue processing completed: ${result.successful} successful, ${result.failed} failed`);
    } catch (error) {
      console.error('Queue processing failed:', error);
      result.errors.push(`Queue processing error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    return result;
  }

  /**
   * Process retry failed emails
   */
  async retryFailed(): Promise<ProcessingResult> {
    const result: ProcessingResult = {
      processed: 0,
      successful: 0,
      failed: 0,
      errors: []
    };

    try {
      const failedEmails = await this.emailModel.getFailedEmails(this.config.batchSize);
      
      if (failedEmails.length === 0) {
        return result;
      }

      console.log(`Retrying ${failedEmails.length} failed emails`);

      for (const email of failedEmails) {
        try {
          const processResult = await this.processEmail(email);
          result.processed++;
          
          if (processResult.success) {
            result.successful++;
          } else {
            result.failed++;
            result.errors.push(`Email ${email.id}: ${processResult.error}`);
          }
        } catch (error) {
          result.processed++;
          result.failed++;
          result.errors.push(`Email ${email.id}: ${error}`);
        }
      }

      console.log(`Retry processing completed: ${result.successful} successful, ${result.failed} failed`);
    } catch (error) {
      console.error('Retry processing failed:', error);
      result.errors.push(`Retry processing error: ${error}`);
    }

    return result;
  }

  /**
   * Process single email
   */
  private async processEmail(email: any): Promise<EmailResult> {
    try {
      // Update status to processing
      await this.emailModel.updateQueueStatus(email.id, 'PROCESSING');

      // Get provider
      const provider = this.providerService.getProvider(email.providerName);
      if (!provider) {
        throw new Error(`Provider ${email.providerName} not found`);
      }

      // Prepare email data
      const emailData: EmailData = {
        to: email.toEmail,
        toName: email.toName,
        from: email.fromEmail,
        fromName: email.fromName,
        subject: email.subject,
        htmlContent: email.htmlContent,
        textContent: email.textContent,
        metadata: email.metadata
      };

      // Send email
      const result = await provider.sendEmail(emailData);

      // Update queue status
      await this.emailModel.updateQueueStatus(
        email.id, 
        result.success ? 'SENT' : 'FAILED',
        result.error
      );

      // Create log entry
      await this.emailModel.createLogEntry({
        queueId: email.id,
        providerName: email.providerName,
        messageId: result.messageId,
        toEmail: email.toEmail,
        subject: email.subject,
        status: result.success ? 'SENT' : 'FAILED',
        sentAt: result.success ? new Date() : undefined,
        errorMessage: result.error,
        metadata: result.metadata
      });

      return result;
    } catch (error) {
      // Update queue status to failed
      await this.emailModel.updateQueueStatus(email.id, 'FAILED', error instanceof Error ? error.message : 'Unknown error');
      
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        provider: email.providerName,
        timestamp: new Date()
      };
    }
  }

  /**
   * Get queue statistics
   */
  async getQueueStats(): Promise<QueueStats> {
    return this.emailModel.getQueueStats();
  }

  /**
   * Cleanup old queue records
   */
  async cleanupOldRecords(): Promise<number> {
    return this.emailModel.cleanupOldEntries(7); // Keep records for 7 days
  }

  /**
   * Get pending emails count
   */
  async getPendingCount(): Promise<number> {
    const stats = await this.getQueueStats();
    return stats.pending;
  }

  /**
   * Get failed emails count
   */
  async getFailedCount(): Promise<number> {
    const stats = await this.getQueueStats();
    return stats.failed;
  }

  /**
   * Retry all failed emails
   */
  async retryAllFailed(): Promise<ProcessingResult> {
    return this.retryFailed();
  }

  /**
   * Get queue health status
   */
  async getQueueHealth(): Promise<{
    isHealthy: boolean;
    pendingCount: number;
    failedCount: number;
    isProcessing: boolean;
    lastProcessed?: Date;
  }> {
    const stats = await this.getQueueStats();
    
    return {
      isHealthy: stats.failed < stats.total * 0.1, // Healthy if < 10% failed
      pendingCount: stats.pending,
      failedCount: stats.failed,
      isProcessing: this.isProcessing
    };
  }

  /**
   * Update queue configuration
   */
  updateConfig(config: Partial<QueueConfig>): void {
    this.config = { ...this.config, ...config };
    
    // Restart processing if interval changed
    if (config.processInterval && this.isProcessing) {
      this.stopProcessing();
      this.startProcessing();
    }
  }

  /**
   * Get current configuration
   */
  getConfig(): QueueConfig {
    return { ...this.config };
  }

  /**
   * Check if queue is processing
   */
  isQueueProcessing(): boolean {
    return this.isProcessing;
  }

  /**
   * Pause queue processing
   */
  pauseProcessing(): void {
    this.stopProcessing();
  }

  /**
   * Resume queue processing
   */
  resumeProcessing(): void {
    this.startProcessing();
  }

  /**
   * Get processing status
   */
  getProcessingStatus(): {
    isProcessing: boolean;
    interval: number;
    batchSize: number;
    maxConcurrent: number;
  } {
    return {
      isProcessing: this.isProcessing,
      interval: this.config.processInterval,
      batchSize: this.config.batchSize,
      maxConcurrent: this.config.maxConcurrent
    };
  }

  /**
   * Utility: Split array into chunks (unused for now)
   */
  // private chunkArray<T>(array: T[], chunkSize: number): T[][] {
  //   const chunks: T[][] = [];
  //   for (let i = 0; i < array.length; i += chunkSize) {
  //     chunks.push(array.slice(i, i + chunkSize));
  //   }
  //   return chunks;
  // }

  /**
   * Get queue metrics
   */
  async getQueueMetrics(): Promise<{
    totalEmails: number;
    successRate: number;
    averageProcessingTime: number;
    peakHour: number;
    byHour: Array<{ hour: number; count: number }>;
  }> {
    const stats = await this.getQueueStats();
    const successRate = stats.total > 0 ? (stats.sent / stats.total) * 100 : 0;
    
    // This would typically come from more detailed metrics
    return {
      totalEmails: stats.total,
      successRate,
      averageProcessingTime: 0, // Would need to track processing times
      peakHour: 0, // Would need to track by hour
      byHour: [] // Would need to track by hour
    };
  }
}
