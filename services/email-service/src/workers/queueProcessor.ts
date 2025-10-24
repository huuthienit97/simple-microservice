/**
 * Background Queue Processor Worker
 */

import { QueueService } from '../services/queueService';
import { EmailModel } from '../models/emailModel';
import { ProviderService } from '../services/providerService';
import { PrismaClient } from '@prisma/client';

export interface QueueProcessorConfig {
  processInterval: number;
  maxRetries: number;
  retryDelay: number;
  batchSize: number;
  maxConcurrent: number;
  cleanupInterval: number;
  healthCheckInterval: number;
}

export class QueueProcessor {
  private queueService: QueueService;
  private emailModel: EmailModel;
  private config: QueueProcessorConfig;
  private isRunning: boolean = false;
  private cleanupInterval: NodeJS.Timeout | null = null;
  private healthCheckInterval: NodeJS.Timeout | null = null;
  private lastProcessed: Date | null = null;
  private processingCount: number = 0;

  constructor(
    queueService: QueueService,
    emailModel: EmailModel,
    config: QueueProcessorConfig
  ) {
    this.queueService = queueService;
    this.emailModel = emailModel;
    this.config = config;
  }

  /**
   * Start the queue processor
   */
  start(): void {
    if (this.isRunning) {
      console.log('Queue processor is already running');
      return;
    }

    this.isRunning = true;
    console.log('🚀 Starting email queue processor...');

    // Start queue processing
    this.queueService.startProcessing();

    // Start cleanup process
    this.startCleanupProcess();

    // Start health check process
    this.startHealthCheckProcess();

    console.log('✅ Email queue processor started successfully');
  }

  /**
   * Stop the queue processor
   */
  stop(): void {
    if (!this.isRunning) {
      console.log('Queue processor is not running');
      return;
    }

    this.isRunning = false;
    console.log('🛑 Stopping email queue processor...');

    // Stop queue processing
    this.queueService.stopProcessing();

    // Stop cleanup process
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }

    // Stop health check process
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
      this.healthCheckInterval = null;
    }

    console.log('✅ Email queue processor stopped');
  }

  /**
   * Start cleanup process
   */
  private startCleanupProcess(): void {
    this.cleanupInterval = setInterval(async () => {
      try {
        console.log('🧹 Running queue cleanup...');
        
        const [queueEntries, logEntries] = await Promise.all([
          this.emailModel.cleanupOldEntries(7), // Keep queue entries for 7 days
          this.emailModel.cleanupOldLogs(90)    // Keep log entries for 90 days
        ]);

        if (queueEntries > 0 || logEntries > 0) {
          console.log(`🧹 Cleanup completed: ${queueEntries} queue entries, ${logEntries} log entries removed`);
        }
      } catch (error) {
        console.error('❌ Cleanup process failed:', error);
      }
    }, this.config.cleanupInterval);
  }

  /**
   * Start health check process
   */
  private startHealthCheckProcess(): void {
    this.healthCheckInterval = setInterval(async () => {
      try {
        const health = await this.getHealthStatus();
        
        if (!health.isHealthy) {
          console.warn('⚠️  Queue processor health check failed:', health);
        }
      } catch (error) {
        console.error('❌ Health check failed:', error);
      }
    }, this.config.healthCheckInterval);
  }

  /**
   * Get processor health status
   */
  async getHealthStatus(): Promise<{
    isHealthy: boolean;
    isRunning: boolean;
    lastProcessed: Date | null;
    processingCount: number;
    queueStats: any;
    errors: string[];
  }> {
    const errors: string[] = [];
    let isHealthy = true;

    try {
      // Check if processor is running
      if (!this.isRunning) {
        isHealthy = false;
        errors.push('Processor is not running');
      }

      // Check queue service health
      const queueHealth = await this.queueService.getQueueHealth();
      if (!queueHealth.isHealthy) {
        isHealthy = false;
        errors.push('Queue service is not healthy');
      }

      // Get queue statistics
      const queueStats = await this.queueService.getQueueStats();
      
      // Check for high failure rate
      if (queueStats.total > 0 && (queueStats.failed / queueStats.total) > 0.1) {
        isHealthy = false;
        errors.push('High failure rate detected');
      }

      // Check for queue backlog
      if (queueStats.pending > 1000) {
        isHealthy = false;
        errors.push('Large queue backlog detected');
      }

      return {
        isHealthy,
        isRunning: this.isRunning,
        lastProcessed: this.lastProcessed,
        processingCount: this.processingCount,
        queueStats,
        errors
      };
    } catch (error) {
      return {
        isHealthy: false,
        isRunning: this.isRunning,
        lastProcessed: this.lastProcessed,
        processingCount: this.processingCount,
        queueStats: {},
        errors: [`Health check error: ${error}`]
      };
    }
  }

  /**
   * Get processor statistics
   */
  async getProcessorStats(): Promise<{
    isRunning: boolean;
    lastProcessed: Date | null;
    processingCount: number;
    queueStats: any;
    config: QueueProcessorConfig;
  }> {
    const queueStats = await this.queueService.getQueueStats();
    
    return {
      isRunning: this.isRunning,
      lastProcessed: this.lastProcessed,
      processingCount: this.processingCount,
      queueStats,
      config: this.config
    };
  }

  /**
   * Update processor configuration
   */
  updateConfig(config: Partial<QueueProcessorConfig>): void {
    this.config = { ...this.config, ...config };
    this.queueService.updateConfig(config);
    
    console.log('📝 Queue processor configuration updated');
  }

  /**
   * Restart processor
   */
  restart(): void {
    console.log('🔄 Restarting queue processor...');
    this.stop();
    setTimeout(() => {
      this.start();
    }, 1000);
  }

  /**
   * Get processor status
   */
  getStatus(): {
    isRunning: boolean;
    isProcessing: boolean;
    lastProcessed: Date | null;
    processingCount: number;
  } {
    return {
      isRunning: this.isRunning,
      isProcessing: this.queueService.isQueueProcessing(),
      lastProcessed: this.lastProcessed,
      processingCount: this.processingCount
    };
  }

  /**
   * Force process queue
   */
  async forceProcess(): Promise<any> {
    if (!this.isRunning) {
      throw new Error('Processor is not running');
    }

    console.log('⚡ Force processing queue...');
    const result = await this.queueService.processQueue();
    this.lastProcessed = new Date();
    this.processingCount++;
    
    return result;
  }

  /**
   * Force retry failed emails
   */
  async forceRetry(): Promise<any> {
    if (!this.isRunning) {
      throw new Error('Processor is not running');
    }

    console.log('🔄 Force retrying failed emails...');
    const result = await this.queueService.retryFailed();
    this.lastProcessed = new Date();
    this.processingCount++;
    
    return result;
  }

  /**
   * Get processor metrics
   */
  async getMetrics(): Promise<{
    uptime: number;
    processingCount: number;
    lastProcessed: Date | null;
    queueMetrics: any;
  }> {
    const queueMetrics = await this.queueService.getQueueMetrics();
    
    return {
      uptime: process.uptime(),
      processingCount: this.processingCount,
      lastProcessed: this.lastProcessed,
      queueMetrics
    };
  }
}

/**
 * Create and configure queue processor
 */
export function createQueueProcessor(
  prisma: PrismaClient,
  providerService: ProviderService,
  config: QueueProcessorConfig
): QueueProcessor {
  const emailModel = new EmailModel(prisma);
  const queueService = new QueueService(emailModel, providerService, config);
  
  return new QueueProcessor(queueService, emailModel, config);
}
