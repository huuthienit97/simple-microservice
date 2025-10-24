/**
 * Email Service Unit Tests
 */

import { EmailService } from '../../src/services/emailService';
import { EmailModel } from '../../src/models/emailModel';
import { TemplateService } from '../../src/services/templateService';
import { ProviderService } from '../../src/services/providerService';
import { RateLimitService } from '../../src/services/rateLimitService';
import { PrismaClient } from '@prisma/client';

// Mock dependencies
jest.mock('../../src/models/emailModel');
jest.mock('../../src/services/templateService');
jest.mock('../../src/services/providerService');
jest.mock('../../src/services/rateLimitService');

describe('EmailService', () => {
  let emailService: EmailService;
  let mockEmailModel: jest.Mocked<EmailModel>;
  let mockTemplateService: jest.Mocked<TemplateService>;
  let mockProviderService: jest.Mocked<ProviderService>;
  let mockRateLimitService: jest.Mocked<RateLimitService>;

  beforeEach(() => {
    mockEmailModel = new EmailModel({} as PrismaClient) as jest.Mocked<EmailModel>;
    mockTemplateService = new TemplateService({} as PrismaClient) as jest.Mocked<TemplateService>;
    mockProviderService = new ProviderService({} as any, {} as any) as jest.Mocked<ProviderService>;
    mockRateLimitService = new RateLimitService({} as any) as jest.Mocked<RateLimitService>;

    emailService = new EmailService(
      mockEmailModel,
      mockTemplateService,
      mockProviderService,
      mockRateLimitService
    );
  });

  describe('sendEmail', () => {
    it('should send email successfully', async () => {
      // Arrange
      const emailData = {
        to: 'test@example.com',
        subject: 'Test Email',
        htmlContent: '<h1>Test</h1>',
        priority: 3
      };

      mockRateLimitService.checkRateLimit.mockResolvedValue(true);
      mockProviderService.getActiveProvider.mockReturnValue({
        name: 'gmail',
        type: 'GMAIL',
        config: { fromEmail: 'noreply@example.com' },
        isReady: () => true,
        sendEmail: jest.fn().mockResolvedValue({
          success: true,
          messageId: 'msg_123',
          provider: 'gmail',
          timestamp: new Date()
        })
      } as any);

      mockEmailModel.createQueueEntry.mockResolvedValue({
        id: 'queue_123',
        toEmail: 'test@example.com',
        subject: 'Test Email',
        status: 'PENDING'
      } as any);

      mockEmailModel.updateQueueStatus.mockResolvedValue({} as any);
      mockEmailModel.createLogEntry.mockResolvedValue({} as any);
      mockRateLimitService.incrementCounter.mockResolvedValue(undefined);

      // Act
      const result = await emailService.sendEmail(emailData);

      // Assert
      expect(result.success).toBe(true);
      expect(result.messageId).toBe('msg_123');
      expect(mockRateLimitService.checkRateLimit).toHaveBeenCalledWith('test@example.com');
      expect(mockProviderService.getActiveProvider).toHaveBeenCalled();
      expect(mockEmailModel.createQueueEntry).toHaveBeenCalled();
    });

    it('should handle rate limit exceeded', async () => {
      // Arrange
      const emailData = {
        to: 'test@example.com',
        subject: 'Test Email',
        htmlContent: '<h1>Test</h1>'
      };

      mockRateLimitService.checkRateLimit.mockResolvedValue(false);

      // Act
      const result = await emailService.sendEmail(emailData);

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toContain('Rate limit exceeded');
    });

    it('should handle no active provider', async () => {
      // Arrange
      const emailData = {
        to: 'test@example.com',
        subject: 'Test Email',
        htmlContent: '<h1>Test</h1>'
      };

      mockRateLimitService.checkRateLimit.mockResolvedValue(true);
      mockProviderService.getActiveProvider.mockReturnValue(null);

      // Act
      const result = await emailService.sendEmail(emailData);

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toContain('No active email provider');
    });

    it('should send template email', async () => {
      // Arrange
      const emailData = {
        to: 'test@example.com',
        templateName: 'welcome',
        templateData: { userName: 'John' }
      };

      mockRateLimitService.checkRateLimit.mockResolvedValue(true);
      mockTemplateService.renderTemplate.mockResolvedValue({
        html: '<h1>Welcome John!</h1>',
        text: 'Welcome John!',
        subject: 'Welcome!'
      });

      mockProviderService.getActiveProvider.mockReturnValue({
        name: 'gmail',
        type: 'GMAIL',
        config: { fromEmail: 'noreply@example.com' },
        isReady: () => true,
        sendEmail: jest.fn().mockResolvedValue({
          success: true,
          messageId: 'msg_123',
          provider: 'gmail',
          timestamp: new Date()
        })
      } as any);

      mockEmailModel.createQueueEntry.mockResolvedValue({
        id: 'queue_123',
        toEmail: 'test@example.com',
        subject: 'Welcome!',
        status: 'PENDING'
      } as any);

      mockEmailModel.updateQueueStatus.mockResolvedValue({} as any);
      mockEmailModel.createLogEntry.mockResolvedValue({} as any);
      mockRateLimitService.incrementCounter.mockResolvedValue(undefined);

      // Act
      const result = await emailService.sendEmail(emailData);

      // Assert
      expect(result.success).toBe(true);
      expect(mockTemplateService.renderTemplate).toHaveBeenCalledWith('welcome', { userName: 'John' });
    });
  });

  describe('sendBulkEmail', () => {
    it('should send bulk emails successfully', async () => {
      // Arrange
      const bulkData = {
        emails: [
          { to: 'user1@example.com', subject: 'Email 1', htmlContent: '<h1>Email 1</h1>' },
          { to: 'user2@example.com', subject: 'Email 2', htmlContent: '<h1>Email 2</h1>' }
        ],
        batchSize: 2
      };

      mockRateLimitService.checkRateLimit.mockResolvedValue(true);
      mockProviderService.getActiveProvider.mockReturnValue({
        name: 'gmail',
        type: 'GMAIL',
        config: { fromEmail: 'noreply@example.com' },
        isReady: () => true,
        sendEmail: jest.fn().mockResolvedValue({
          success: true,
          messageId: 'msg_123',
          provider: 'gmail',
          timestamp: new Date()
        })
      } as any);

      mockEmailModel.createQueueEntry.mockResolvedValue({
        id: 'queue_123',
        toEmail: 'test@example.com',
        subject: 'Test Email',
        status: 'PENDING'
      } as any);

      mockEmailModel.updateQueueStatus.mockResolvedValue({} as any);
      mockEmailModel.createLogEntry.mockResolvedValue({} as any);
      mockRateLimitService.incrementCounter.mockResolvedValue(undefined);

      // Act
      const result = await emailService.sendBulkEmail(bulkData);

      // Assert
      expect(result).toHaveLength(2);
      expect(result[0].success).toBe(true);
      expect(result[1].success).toBe(true);
    });
  });

  describe('scheduleEmail', () => {
    it('should schedule email for later sending', async () => {
      // Arrange
      const emailData = {
        to: 'test@example.com',
        subject: 'Scheduled Email',
        htmlContent: '<h1>Scheduled</h1>'
      };
      const scheduledAt = new Date(Date.now() + 60000); // 1 minute from now

      mockRateLimitService.checkRateLimit.mockResolvedValue(true);
      mockProviderService.getActiveProvider.mockReturnValue({
        name: 'gmail',
        type: 'GMAIL',
        config: { fromEmail: 'noreply@example.com' },
        isReady: () => true
      } as any);

      mockEmailModel.createQueueEntry.mockResolvedValue({
        id: 'queue_123',
        toEmail: 'test@example.com',
        subject: 'Scheduled Email',
        status: 'PENDING',
        scheduledAt
      } as any);

      // Act
      const result = await emailService.scheduleEmail(emailData, scheduledAt);

      // Assert
      expect(result.success).toBe(true);
      expect(result.metadata?.scheduled).toBe(true);
      expect(mockEmailModel.createQueueEntry).toHaveBeenCalledWith(
        expect.objectContaining({
          scheduledAt
        })
      );
    });
  });

  describe('getEmailStatus', () => {
    it('should return email status', async () => {
      // Arrange
      const queueId = 'queue_123';
      const mockQueueEntry = {
        id: queueId,
        status: 'SENT',
        providerName: 'gmail',
        sentAt: new Date(),
        retryCount: 0,
        maxRetries: 3,
        emailLogs: [
          { status: 'DELIVERED', deliveredAt: new Date() }
        ]
      };

      mockEmailModel.getQueueEntry.mockResolvedValue(mockQueueEntry as any);

      // Act
      const result = await emailService.getEmailStatus(queueId);

      // Assert
      expect(result).toEqual({
        id: queueId,
        status: 'SENT',
        provider: 'gmail',
        sentAt: mockQueueEntry.sentAt,
        deliveredAt: mockQueueEntry.emailLogs[0].deliveredAt,
        retryCount: 0,
        maxRetries: 3
      });
    });

    it('should return null for non-existent email', async () => {
      // Arrange
      mockEmailModel.getQueueEntry.mockResolvedValue(null);

      // Act
      const result = await emailService.getEmailStatus('non-existent');

      // Assert
      expect(result).toBeNull();
    });
  });

  describe('retryFailedEmail', () => {
    it('should retry failed email successfully', async () => {
      // Arrange
      const queueId = 'queue_123';
      const mockQueueEntry = {
        id: queueId,
        status: 'FAILED',
        providerName: 'gmail',
        toEmail: 'test@example.com',
        subject: 'Test Email',
        htmlContent: '<h1>Test</h1>',
        retryCount: 1,
        maxRetries: 3
      };

      mockEmailModel.getQueueEntry.mockResolvedValue(mockQueueEntry as any);
      mockProviderService.getProviderByName.mockReturnValue({
        name: 'gmail',
        type: 'GMAIL',
        isReady: () => true,
        sendEmail: jest.fn().mockResolvedValue({
          success: true,
          messageId: 'msg_123',
          provider: 'gmail',
          timestamp: new Date()
        })
      } as any);

      mockEmailModel.incrementRetryCount.mockResolvedValue({} as any);
      mockEmailModel.updateQueueStatus.mockResolvedValue({} as any);
      mockEmailModel.createLogEntry.mockResolvedValue({} as any);

      // Act
      const result = await emailService.retryFailedEmail(queueId);

      // Assert
      expect(result.success).toBe(true);
      expect(mockEmailModel.incrementRetryCount).toHaveBeenCalledWith(queueId);
    });

    it('should handle email not found', async () => {
      // Arrange
      mockEmailModel.getQueueEntry.mockResolvedValue(null);

      // Act
      const result = await emailService.retryFailedEmail('non-existent');

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toContain('Email not found');
    });

    it('should handle email not in failed state', async () => {
      // Arrange
      const mockQueueEntry = {
        id: 'queue_123',
        status: 'SENT',
        providerName: 'gmail'
      };

      mockEmailModel.getQueueEntry.mockResolvedValue(mockQueueEntry as any);

      // Act
      const result = await emailService.retryFailedEmail('queue_123');

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toContain('Email is not in failed state');
    });

    it('should handle max retries exceeded', async () => {
      // Arrange
      const mockQueueEntry = {
        id: 'queue_123',
        status: 'FAILED',
        providerName: 'gmail',
        retryCount: 3,
        maxRetries: 3
      };

      mockEmailModel.getQueueEntry.mockResolvedValue(mockQueueEntry as any);

      // Act
      const result = await emailService.retryFailedEmail('queue_123');

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toContain('Maximum retry attempts exceeded');
    });
  });

  describe('cancelEmail', () => {
    it('should cancel email successfully', async () => {
      // Arrange
      const queueId = 'queue_123';
      mockEmailModel.cancelEmail.mockResolvedValue({} as any);

      // Act
      const result = await emailService.cancelEmail(queueId);

      // Assert
      expect(result).toBe(true);
      expect(mockEmailModel.cancelEmail).toHaveBeenCalledWith(queueId);
    });

    it('should handle cancel email failure', async () => {
      // Arrange
      const queueId = 'queue_123';
      mockEmailModel.cancelEmail.mockRejectedValue(new Error('Cancel failed'));

      // Act
      const result = await emailService.cancelEmail(queueId);

      // Assert
      expect(result).toBe(false);
    });
  });

  describe('getDeliveryStats', () => {
    it('should return delivery statistics', async () => {
      // Arrange
      const mockStats = {
        total: 100,
        sent: 95,
        delivered: 90,
        opened: 45,
        clicked: 10,
        bounced: 5,
        failed: 5,
        deliveryRate: 94.7,
        openRate: 50,
        clickRate: 11.1
      };

      mockEmailModel.getDeliveryStats.mockResolvedValue(mockStats);

      // Act
      const result = await emailService.getDeliveryStats();

      // Assert
      expect(result).toEqual(mockStats);
      expect(mockEmailModel.getDeliveryStats).toHaveBeenCalledWith(undefined, 30);
    });

    it('should return delivery statistics with provider filter', async () => {
      // Arrange
      const mockStats = {
        total: 50,
        sent: 48,
        delivered: 45,
        opened: 20,
        clicked: 5,
        bounced: 3,
        failed: 2,
        deliveryRate: 93.8,
        openRate: 44.4,
        clickRate: 11.1
      };

      mockEmailModel.getDeliveryStats.mockResolvedValue(mockStats);

      // Act
      const result = await emailService.getDeliveryStats('gmail', 7);

      // Assert
      expect(result).toEqual(mockStats);
      expect(mockEmailModel.getDeliveryStats).toHaveBeenCalledWith('gmail', 7);
    });
  });

  describe('getQueueStats', () => {
    it('should return queue statistics', async () => {
      // Arrange
      const mockStats = {
        total: 100,
        pending: 10,
        processing: 5,
        sent: 80,
        failed: 5,
        cancelled: 0,
        byProvider: { gmail: 90, sendgrid: 10 },
        byPriority: { 1: 20, 2: 30, 3: 50 }
      };

      mockEmailModel.getQueueStats.mockResolvedValue(mockStats);

      // Act
      const result = await emailService.getQueueStats();

      // Assert
      expect(result).toEqual(mockStats);
      expect(mockEmailModel.getQueueStats).toHaveBeenCalled();
    });
  });

  describe('cleanupOldRecords', () => {
    it('should cleanup old records', async () => {
      // Arrange
      mockEmailModel.cleanupOldEntries.mockResolvedValue(50);
      mockEmailModel.cleanupOldLogs.mockResolvedValue(200);

      // Act
      const result = await emailService.cleanupOldRecords();

      // Assert
      expect(result).toEqual({
        queueEntries: 50,
        logEntries: 200
      });
      expect(mockEmailModel.cleanupOldEntries).toHaveBeenCalledWith(7);
      expect(mockEmailModel.cleanupOldLogs).toHaveBeenCalledWith(90);
    });
  });
});
