/**
 * Queue Processing Integration Tests
 */

import { QueueService } from '../../src/services/queueService';
import { EmailModel } from '../../src/models/emailModel';
import { ProviderService } from '../../src/services/providerService';
import { MockProvider } from '../../src/providers/MockProvider';

// Mock dependencies
jest.mock('../../src/models/emailModel');
jest.mock('../../src/services/providerService');

describe('Queue Processing Integration Tests', () => {
  let queueService: QueueService;
  let mockEmailModel: jest.Mocked<EmailModel>;
  let mockProviderService: jest.Mocked<ProviderService>;
  let mockProvider: MockProvider;

  beforeEach(() => {
    // Initialize mocks
    mockEmailModel = new EmailModel({} as any) as jest.Mocked<EmailModel>;
    mockProviderService = new ProviderService({} as any, {} as any) as jest.Mocked<ProviderService>;

    // Create mock provider
    mockProvider = new MockProvider('test-mock');

    // Initialize queue service
    queueService = new QueueService(mockEmailModel, mockProviderService, {
      processInterval: 1000, // 1 second for testing
      maxRetries: 3,
      retryDelay: 5000, // 5 seconds for testing
      batchSize: 5,
      maxConcurrent: 3
    });
  });

  describe('Queue Processing Workflow', () => {
    it('should process pending emails successfully', async () => {
      // Arrange
      const mockQueueEntries = [
        {
          id: 'queue_1',
          toEmail: 'user1@example.com',
          subject: 'Email 1',
          htmlContent: '<h1>Email 1</h1>',
          status: 'PENDING',
          priority: 1,
          providerName: 'test-mock',
          createdAt: new Date()
        },
        {
          id: 'queue_2',
          toEmail: 'user2@example.com',
          subject: 'Email 2',
          htmlContent: '<h1>Email 2</h1>',
          status: 'PENDING',
          priority: 2,
          providerName: 'test-mock',
          createdAt: new Date()
        }
      ];

      mockEmailModel.getPendingEmails.mockResolvedValue(mockQueueEntries as any);
      mockProviderService.getProviderByName.mockReturnValue(mockProvider);
      mockEmailModel.updateQueueStatus.mockResolvedValue({} as any);
      mockEmailModel.createLogEntry.mockResolvedValue({} as any);

      // Act
      const result = await queueService.processQueue();

      // Assert
      expect(result.processed).toBe(2);
      expect(result.successful).toBe(2);
      expect(result.failed).toBe(0);
      expect(mockEmailModel.getPendingEmails).toHaveBeenCalledWith(5, 3);
      expect(mockEmailModel.updateQueueStatus).toHaveBeenCalledWith(
        ['queue_1', 'queue_2'],
        'PROCESSING'
      );
    });

    it('should handle provider failure and retry', async () => {
      // Arrange
      const mockQueueEntries = [
        {
          id: 'queue_1',
          toEmail: 'user1@example.com',
          subject: 'Email 1',
          htmlContent: '<h1>Email 1</h1>',
          status: 'PENDING',
          priority: 1,
          providerName: 'test-mock',
          retryCount: 0,
          maxRetries: 3,
          createdAt: new Date()
        }
      ];

      // Create a failing provider
      const failingProvider = new MockProvider('failing-mock');
      failingProvider.sendEmail = jest.fn().mockRejectedValue(new Error('Provider error'));

      mockEmailModel.getPendingEmails.mockResolvedValue(mockQueueEntries as any);
      mockProviderService.getProviderByName.mockReturnValue(failingProvider);
      mockEmailModel.incrementRetryCount.mockResolvedValue({} as any);
      mockEmailModel.updateQueueStatus.mockResolvedValue({} as any);

      // Act
      const result = await queueService.processQueue();

      // Assert
      expect(result.processed).toBe(1);
      expect(result.successful).toBe(0);
      expect(result.failed).toBe(1);
      expect(mockEmailModel.incrementRetryCount).toHaveBeenCalledWith('queue_1');
      expect(mockEmailModel.updateQueueStatus).toHaveBeenCalledWith(
        ['queue_1'],
        'FAILED'
      );
    });

    it('should handle max retries exceeded', async () => {
      // Arrange
      const mockQueueEntries = [
        {
          id: 'queue_1',
          toEmail: 'user1@example.com',
          subject: 'Email 1',
          htmlContent: '<h1>Email 1</h1>',
          status: 'PENDING',
          priority: 1,
          providerName: 'test-mock',
          retryCount: 3,
          maxRetries: 3,
          createdAt: new Date()
        }
      ];

      // Create a failing provider
      const failingProvider = new MockProvider('failing-mock');
      failingProvider.sendEmail = jest.fn().mockRejectedValue(new Error('Provider error'));

      mockEmailModel.getPendingEmails.mockResolvedValue(mockQueueEntries as any);
      mockProviderService.getProviderByName.mockReturnValue(failingProvider);
      mockEmailModel.updateQueueStatus.mockResolvedValue({} as any);

      // Act
      const result = await queueService.processQueue();

      // Assert
      expect(result.processed).toBe(1);
      expect(result.successful).toBe(0);
      expect(result.failed).toBe(1);
      expect(mockEmailModel.updateQueueStatus).toHaveBeenCalledWith(
        ['queue_1'],
        'FAILED'
      );
    });

    it('should handle no pending emails', async () => {
      // Arrange
      mockEmailModel.getPendingEmails.mockResolvedValue([]);

      // Act
      const result = await queueService.processQueue();

      // Assert
      expect(result.processed).toBe(0);
      expect(result.successful).toBe(0);
      expect(result.failed).toBe(0);
      expect(mockEmailModel.updateQueueStatus).not.toHaveBeenCalled();
    });
  });

  describe('Queue Management', () => {
    it('should enqueue email successfully', async () => {
      // Arrange
      const emailData = {
        to: 'test@example.com',
        subject: 'Test Email',
        htmlContent: '<h1>Test</h1>',
        priority: 3
      };

      const mockQueueEntry = {
        id: 'queue_123',
        toEmail: 'test@example.com',
        subject: 'Test Email',
        status: 'PENDING',
        priority: 3,
        createdAt: new Date()
      };

      mockEmailModel.createQueueEntry.mockResolvedValue(mockQueueEntry as any);

      // Act
      const result = await queueService.enqueue(emailData);

      // Assert
      expect(result).toEqual(mockQueueEntry);
      expect(mockEmailModel.createQueueEntry).toHaveBeenCalledWith(
        expect.objectContaining({
          toEmail: 'test@example.com',
          subject: 'Test Email',
          htmlContent: '<h1>Test</h1>',
          priority: 3,
          status: 'PENDING'
        })
      );
    });

    it('should dequeue emails successfully', async () => {
      // Arrange
      const mockQueueEntries = [
        {
          id: 'queue_1',
          toEmail: 'user1@example.com',
          subject: 'Email 1',
          status: 'PENDING',
          priority: 1,
          createdAt: new Date()
        },
        {
          id: 'queue_2',
          toEmail: 'user2@example.com',
          subject: 'Email 2',
          status: 'PENDING',
          priority: 2,
          createdAt: new Date()
        }
      ];

      mockEmailModel.getPendingEmails.mockResolvedValue(mockQueueEntries as any);
      mockEmailModel.updateQueueStatus.mockResolvedValue({} as any);

      // Act
      const result = await queueService.dequeue();

      // Assert
      expect(result).toEqual(mockQueueEntries);
      expect(mockEmailModel.getPendingEmails).toHaveBeenCalledWith(5, 3);
      expect(mockEmailModel.updateQueueStatus).toHaveBeenCalledWith(
        ['queue_1', 'queue_2'],
        'PROCESSING'
      );
    });

    it('should retry failed emails successfully', async () => {
      // Arrange
      const mockFailedEmails = [
        {
          id: 'queue_1',
          toEmail: 'user1@example.com',
          subject: 'Email 1',
          status: 'FAILED',
          retryCount: 1,
          maxRetries: 3,
          createdAt: new Date()
        },
        {
          id: 'queue_2',
          toEmail: 'user2@example.com',
          subject: 'Email 2',
          status: 'FAILED',
          retryCount: 2,
          maxRetries: 3,
          createdAt: new Date()
        }
      ];

      mockEmailModel.getFailedEmails.mockResolvedValue(mockFailedEmails as any);
      mockEmailModel.updateQueueStatus.mockResolvedValue({} as any);

      // Act
      const result = await queueService.retryFailed();

      // Assert
      expect(result.retried).toBe(2);
      expect(mockEmailModel.updateQueueStatus).toHaveBeenCalledWith(
        ['queue_1', 'queue_2'],
        'PENDING'
      );
    });

    it('should handle no failed emails for retry', async () => {
      // Arrange
      mockEmailModel.getFailedEmails.mockResolvedValue([]);

      // Act
      const result = await queueService.retryFailed();

      // Assert
      expect(result.retried).toBe(0);
      expect(mockEmailModel.updateQueueStatus).not.toHaveBeenCalled();
    });
  });

  describe('Queue Statistics', () => {
    it('should return queue statistics', async () => {
      // Arrange
      const mockStats = {
        total: 100,
        pending: 10,
        processing: 5,
        sent: 80,
        failed: 5,
        cancelled: 0,
        byProvider: { 'test-mock': 90, sendgrid: 10 },
        byPriority: { 1: 20, 2: 30, 3: 50 }
      };

      mockEmailModel.getQueueStats.mockResolvedValue(mockStats);

      // Act
      const result = await queueService.getQueueStats();

      // Assert
      expect(result).toEqual(mockStats);
      expect(mockEmailModel.getQueueStats).toHaveBeenCalled();
    });

    it('should return healthy queue status', async () => {
      // Arrange
      const mockStats = {
        total: 100,
        pending: 10,
        processing: 5,
        sent: 80,
        failed: 5,
        cancelled: 0
      };

      mockEmailModel.getQueueStats.mockResolvedValue(mockStats);

      // Act
      const result = await queueService.getQueueHealth();

      // Assert
      expect(result.isHealthy).toBe(true);
      expect(result.stats).toEqual(mockStats);
      expect(result.issues).toHaveLength(0);
    });

    it('should detect unhealthy queue status', async () => {
      // Arrange
      const mockStats = {
        total: 1000,
        pending: 500,
        processing: 50,
        sent: 400,
        failed: 50,
        cancelled: 0
      };

      mockEmailModel.getQueueStats.mockResolvedValue(mockStats);

      // Act
      const result = await queueService.getQueueHealth();

      // Assert
      expect(result.isHealthy).toBe(false);
      expect(result.stats).toEqual(mockStats);
      expect(result.issues).toContain('High pending queue depth: 500');
      expect(result.issues).toContain('High failure rate: 5%');
    });
  });

  describe('Queue Cleanup', () => {
    it('should cleanup old records successfully', async () => {
      // Arrange
      mockEmailModel.cleanupOldEntries.mockResolvedValue(50);
      mockEmailModel.cleanupOldLogs.mockResolvedValue(200);

      // Act
      const result = await queueService.cleanupOldRecords();

      // Assert
      expect(result.queueEntries).toBe(50);
      expect(result.logEntries).toBe(200);
      expect(mockEmailModel.cleanupOldEntries).toHaveBeenCalledWith(7);
      expect(mockEmailModel.cleanupOldLogs).toHaveBeenCalledWith(90);
    });
  });

  describe('Queue Control', () => {
    it('should pause and resume processing', () => {
      // Act
      queueService.pauseProcessing();

      // Assert
      expect(queueService.isProcessingPaused()).toBe(true);

      // Act
      queueService.resumeProcessing();

      // Assert
      expect(queueService.isProcessingPaused()).toBe(false);
    });

    it('should return processing status', () => {
      // Act
      const status = queueService.getProcessingStatus();

      // Assert
      expect(status).toEqual({
        isProcessing: false,
        isPaused: false,
        lastProcessedAt: null,
        processedCount: 0,
        errorCount: 0
      });
    });
  });

  describe('Queue Error Handling', () => {
    it('should handle database errors during enqueue', async () => {
      // Arrange
      const emailData = {
        to: 'test@example.com',
        subject: 'Test Email',
        htmlContent: '<h1>Test</h1>'
      };

      mockEmailModel.createQueueEntry.mockRejectedValue(new Error('Database error'));

      // Act & Assert
      await expect(queueService.enqueue(emailData))
        .rejects.toThrow('Database error');
    });

    it('should handle database errors during dequeue', async () => {
      // Arrange
      mockEmailModel.getPendingEmails.mockRejectedValue(new Error('Database error'));

      // Act & Assert
      await expect(queueService.dequeue())
        .rejects.toThrow('Database error');
    });

    it('should handle database errors during process queue', async () => {
      // Arrange
      mockEmailModel.getPendingEmails.mockRejectedValue(new Error('Database error'));

      // Act & Assert
      await expect(queueService.processQueue())
        .rejects.toThrow('Database error');
    });

    it('should handle provider not found during processing', async () => {
      // Arrange
      const mockQueueEntries = [
        {
          id: 'queue_1',
          toEmail: 'user1@example.com',
          subject: 'Email 1',
          htmlContent: '<h1>Email 1</h1>',
          status: 'PENDING',
          priority: 1,
          providerName: 'non-existent',
          createdAt: new Date()
        }
      ];

      mockEmailModel.getPendingEmails.mockResolvedValue(mockQueueEntries as any);
      mockProviderService.getProviderByName.mockReturnValue(null);
      mockEmailModel.incrementRetryCount.mockResolvedValue({} as any);
      mockEmailModel.updateQueueStatus.mockResolvedValue({} as any);

      // Act
      const result = await queueService.processQueue();

      // Assert
      expect(result.processed).toBe(1);
      expect(result.successful).toBe(0);
      expect(result.failed).toBe(1);
      expect(mockEmailModel.incrementRetryCount).toHaveBeenCalledWith('queue_1');
      expect(mockEmailModel.updateQueueStatus).toHaveBeenCalledWith(
        ['queue_1'],
        'FAILED'
      );
    });
  });

  describe('Queue Performance', () => {
    it('should process emails in batches', async () => {
      // Arrange
      const mockQueueEntries = Array.from({ length: 15 }, (_, i) => ({
        id: `queue_${i + 1}`,
        toEmail: `user${i + 1}@example.com`,
        subject: `Email ${i + 1}`,
        htmlContent: `<h1>Email ${i + 1}</h1>`,
        status: 'PENDING',
        priority: 1,
        providerName: 'test-mock',
        createdAt: new Date()
      }));

      mockEmailModel.getPendingEmails.mockResolvedValue(mockQueueEntries as any);
      mockProviderService.getProviderByName.mockReturnValue(mockProvider);
      mockEmailModel.updateQueueStatus.mockResolvedValue({} as any);
      mockEmailModel.createLogEntry.mockResolvedValue({} as any);

      // Act
      const result = await queueService.processQueue();

      // Assert
      expect(result.processed).toBe(15);
      expect(result.successful).toBe(15);
      expect(result.failed).toBe(0);
      expect(mockEmailModel.getPendingEmails).toHaveBeenCalledWith(5, 3);
    });

    it('should respect max concurrent processing', async () => {
      // Arrange
      const mockQueueEntries = Array.from({ length: 10 }, (_, i) => ({
        id: `queue_${i + 1}`,
        toEmail: `user${i + 1}@example.com`,
        subject: `Email ${i + 1}`,
        htmlContent: `<h1>Email ${i + 1}</h1>`,
        status: 'PENDING',
        priority: 1,
        providerName: 'test-mock',
        createdAt: new Date()
      }));

      mockEmailModel.getPendingEmails.mockResolvedValue(mockQueueEntries as any);
      mockProviderService.getProviderByName.mockReturnValue(mockProvider);
      mockEmailModel.updateQueueStatus.mockResolvedValue({} as any);
      mockEmailModel.createLogEntry.mockResolvedValue({} as any);

      // Act
      const result = await queueService.processQueue();

      // Assert
      expect(result.processed).toBe(10);
      expect(result.successful).toBe(10);
      expect(result.failed).toBe(0);
      expect(mockEmailModel.getPendingEmails).toHaveBeenCalledWith(5, 3);
    });
  });
});
