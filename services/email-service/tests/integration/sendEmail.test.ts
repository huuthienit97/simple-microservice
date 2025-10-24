/**
 * Email Sending Integration Tests
 */

import request from 'supertest';
import express from 'express';
import { PrismaClient } from '@prisma/client';
import { createEmailRoutes } from '../../src/routes/emailRoutes';
import { EmailModel } from '../../src/models/emailModel';
import { TemplateService } from '../../src/services/templateService';
import { ProviderService } from '../../src/services/providerService';
import { RateLimitService } from '../../src/services/rateLimitService';
import { MockProvider } from '../../src/providers/MockProvider';

// Mock dependencies
jest.mock('../../src/models/emailModel');
jest.mock('../../src/services/templateService');
jest.mock('../../src/services/providerService');
jest.mock('../../src/services/rateLimitService');

describe('Email Sending Integration Tests', () => {
  let app: express.Application;
  let mockEmailModel: jest.Mocked<EmailModel>;
  let mockTemplateService: jest.Mocked<TemplateService>;
  let mockProviderService: jest.Mocked<ProviderService>;
  let mockRateLimitService: jest.Mocked<RateLimitService>;
  let mockProvider: MockProvider;

  beforeEach(() => {
    // Create Express app
    app = express();
    app.use(express.json());

    // Initialize mocks
    mockEmailModel = new EmailModel({} as PrismaClient) as jest.Mocked<EmailModel>;
    mockTemplateService = new TemplateService({} as PrismaClient) as jest.Mocked<TemplateService>;
    mockProviderService = new ProviderService({} as any, {} as any) as jest.Mocked<ProviderService>;
    mockRateLimitService = new RateLimitService({} as any) as jest.Mocked<RateLimitService>;

    // Create mock provider
    mockProvider = new MockProvider('test-mock');

    // Setup mocks
    mockRateLimitService.checkRateLimit.mockResolvedValue(true);
    mockProviderService.getActiveProvider.mockReturnValue(mockProvider);
    mockEmailModel.createQueueEntry.mockResolvedValue({
      id: 'queue_123',
      toEmail: 'test@example.com',
      subject: 'Test Email',
      status: 'PENDING',
      createdAt: new Date()
    } as any);
    mockEmailModel.updateQueueStatus.mockResolvedValue({} as any);
    mockEmailModel.createLogEntry.mockResolvedValue({} as any);
    mockRateLimitService.incrementCounter.mockResolvedValue(undefined);

    // Setup routes
    app.use('/api/email', createEmailRoutes(
      mockEmailModel,
      mockTemplateService,
      mockProviderService,
      mockRateLimitService
    ));
  });

  describe('POST /api/email/send', () => {
    it('should send email successfully', async () => {
      // Arrange
      const emailData = {
        to: 'test@example.com',
        subject: 'Test Email',
        htmlContent: '<h1>Test</h1>',
        textContent: 'Test',
        priority: 3
      };

      // Act
      const response = await request(app)
        .post('/api/email/send')
        .send(emailData)
        .expect(200);

      // Assert
      expect(response.body.success).toBe(true);
      expect(response.body.messageId).toMatch(/^mock-\d+$/);
      expect(response.body.provider).toBe('test-mock');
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
      const response = await request(app)
        .post('/api/email/send')
        .send(emailData)
        .expect(429);

      // Assert
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Rate limit exceeded');
    });

    it('should handle missing required fields', async () => {
      // Arrange
      const emailData = {
        subject: 'Test Email',
        htmlContent: '<h1>Test</h1>'
        // Missing 'to' field
      };

      // Act
      const response = await request(app)
        .post('/api/email/send')
        .send(emailData)
        .expect(400);

      // Assert
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Missing required fields');
    });

    it('should handle no active provider', async () => {
      // Arrange
      const emailData = {
        to: 'test@example.com',
        subject: 'Test Email',
        htmlContent: '<h1>Test</h1>'
      };

      mockProviderService.getActiveProvider.mockReturnValue(null);

      // Act
      const response = await request(app)
        .post('/api/email/send')
        .send(emailData)
        .expect(500);

      // Assert
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('No active email provider');
    });
  });

  describe('POST /api/email/send-bulk', () => {
    it('should send bulk emails successfully', async () => {
      // Arrange
      const bulkData = {
        emails: [
          {
            to: 'user1@example.com',
            subject: 'Bulk Email 1',
            htmlContent: '<h1>Email 1</h1>'
          },
          {
            to: 'user2@example.com',
            subject: 'Bulk Email 2',
            htmlContent: '<h1>Email 2</h1>'
          }
        ],
        batchSize: 2,
        delayBetweenBatches: 1000
      };

      // Act
      const response = await request(app)
        .post('/api/email/send-bulk')
        .send(bulkData)
        .expect(200);

      // Assert
      expect(response.body.success).toBe(true);
      expect(response.body.total).toBe(2);
      expect(response.body.successful).toBe(2);
      expect(response.body.failed).toBe(0);
      expect(response.body.results).toHaveLength(2);
    });

    it('should handle empty emails array', async () => {
      // Arrange
      const bulkData = {
        emails: [],
        batchSize: 10
      };

      // Act
      const response = await request(app)
        .post('/api/email/send-bulk')
        .send(bulkData)
        .expect(400);

      // Assert
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('emails array is required');
    });

    it('should handle invalid batch size', async () => {
      // Arrange
      const bulkData = {
        emails: [
          {
            to: 'user1@example.com',
            subject: 'Bulk Email 1',
            htmlContent: '<h1>Email 1</h1>'
          }
        ],
        batchSize: 0 // Invalid batch size
      };

      // Act
      const response = await request(app)
        .post('/api/email/send-bulk')
        .send(bulkData)
        .expect(400);

      // Assert
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Batch size must be between 1 and 100');
    });
  });

  describe('POST /api/email/send-template', () => {
    it('should send template email successfully', async () => {
      // Arrange
      const templateData = {
        templateName: 'welcome',
        templateData: { userName: 'John', appName: 'MyApp' },
        to: 'test@example.com',
        toName: 'John Doe'
      };

      mockTemplateService.renderTemplate.mockResolvedValue({
        html: '<h1>Welcome John!</h1><p>Thanks for joining MyApp.</p>',
        text: 'Welcome John!\n\nThanks for joining MyApp.',
        subject: 'Welcome to MyApp!'
      });

      // Act
      const response = await request(app)
        .post('/api/email/send-template')
        .send(templateData)
        .expect(200);

      // Assert
      expect(response.body.success).toBe(true);
      expect(response.body.messageId).toMatch(/^mock-\d+$/);
      expect(mockTemplateService.renderTemplate).toHaveBeenCalledWith('welcome', {
        userName: 'John',
        appName: 'MyApp'
      });
    });

    it('should handle template not found', async () => {
      // Arrange
      const templateData = {
        templateName: 'non-existent',
        templateData: { userName: 'John' },
        to: 'test@example.com'
      };

      mockTemplateService.renderTemplate.mockRejectedValue(new Error('Template not found'));

      // Act
      const response = await request(app)
        .post('/api/email/send-template')
        .send(templateData)
        .expect(500);

      // Assert
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Template not found');
    });

    it('should handle missing template name', async () => {
      // Arrange
      const templateData = {
        templateData: { userName: 'John' },
        to: 'test@example.com'
        // Missing templateName
      };

      // Act
      const response = await request(app)
        .post('/api/email/send-template')
        .send(templateData)
        .expect(400);

      // Assert
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('templateName and to are required');
    });
  });

  describe('POST /api/email/schedule', () => {
    it('should schedule email successfully', async () => {
      // Arrange
      const emailData = {
        emailData: {
          to: 'test@example.com',
          subject: 'Scheduled Email',
          htmlContent: '<h1>Scheduled</h1>'
        },
        scheduledAt: new Date(Date.now() + 60000).toISOString() // 1 minute from now
      };

      // Act
      const response = await request(app)
        .post('/api/email/schedule')
        .send(emailData)
        .expect(200);

      // Assert
      expect(response.body.success).toBe(true);
      expect(response.body.messageId).toMatch(/^mock-\d+$/);
      expect(response.body.scheduledAt).toBe(emailData.scheduledAt);
    });

    it('should handle invalid scheduled date', async () => {
      // Arrange
      const emailData = {
        emailData: {
          to: 'test@example.com',
          subject: 'Scheduled Email',
          htmlContent: '<h1>Scheduled</h1>'
        },
        scheduledAt: 'invalid-date'
      };

      // Act
      const response = await request(app)
        .post('/api/email/schedule')
        .send(emailData)
        .expect(400);

      // Assert
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid scheduledAt date format');
    });

    it('should handle past scheduled date', async () => {
      // Arrange
      const emailData = {
        emailData: {
          to: 'test@example.com',
          subject: 'Scheduled Email',
          htmlContent: '<h1>Scheduled</h1>'
        },
        scheduledAt: new Date(Date.now() - 60000).toISOString() // 1 minute ago
      };

      // Act
      const response = await request(app)
        .post('/api/email/schedule')
        .send(emailData)
        .expect(400);

      // Assert
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('scheduledAt must be in the future');
    });
  });

  describe('GET /api/email/status/:id', () => {
    it('should return email status successfully', async () => {
      // Arrange
      const queueId = 'queue_123';
      const mockQueueEntry = {
        id: queueId,
        status: 'SENT',
        providerName: 'test-mock',
        sentAt: new Date(),
        retryCount: 0,
        maxRetries: 3,
        emailLogs: [
          { status: 'DELIVERED', deliveredAt: new Date() }
        ]
      };

      mockEmailModel.getQueueEntry.mockResolvedValue(mockQueueEntry as any);

      // Act
      const response = await request(app)
        .get(`/api/email/status/${queueId}`)
        .expect(200);

      // Assert
      expect(response.body.success).toBe(true);
      expect(response.body.status).toEqual({
        id: queueId,
        status: 'SENT',
        provider: 'test-mock',
        sentAt: mockQueueEntry.sentAt,
        deliveredAt: mockQueueEntry.emailLogs[0].deliveredAt,
        retryCount: 0,
        maxRetries: 3
      });
    });

    it('should handle email not found', async () => {
      // Arrange
      const queueId = 'non-existent';
      mockEmailModel.getQueueEntry.mockResolvedValue(null);

      // Act
      const response = await request(app)
        .get(`/api/email/status/${queueId}`)
        .expect(404);

      // Assert
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Email not found');
    });
  });

  describe('DELETE /api/email/:id', () => {
    it('should cancel email successfully', async () => {
      // Arrange
      const queueId = 'queue_123';
      mockEmailModel.cancelEmail.mockResolvedValue({} as any);

      // Act
      const response = await request(app)
        .delete(`/api/email/${queueId}`)
        .expect(200);

      // Assert
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('Email cancelled successfully');
      expect(mockEmailModel.cancelEmail).toHaveBeenCalledWith(queueId);
    });

    it('should handle cancel email failure', async () => {
      // Arrange
      const queueId = 'queue_123';
      mockEmailModel.cancelEmail.mockRejectedValue(new Error('Cancel failed'));

      // Act
      const response = await request(app)
        .delete(`/api/email/${queueId}`)
        .expect(500);

      // Assert
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Cancel failed');
    });
  });

  describe('POST /api/email/:id/retry', () => {
    it('should retry failed email successfully', async () => {
      // Arrange
      const queueId = 'queue_123';
      const mockQueueEntry = {
        id: queueId,
        status: 'FAILED',
        providerName: 'test-mock',
        toEmail: 'test@example.com',
        subject: 'Test Email',
        htmlContent: '<h1>Test</h1>',
        retryCount: 1,
        maxRetries: 3
      };

      mockEmailModel.getQueueEntry.mockResolvedValue(mockQueueEntry as any);
      mockProviderService.getProviderByName.mockReturnValue(mockProvider);
      mockEmailModel.incrementRetryCount.mockResolvedValue({} as any);
      mockEmailModel.updateQueueStatus.mockResolvedValue({} as any);
      mockEmailModel.createLogEntry.mockResolvedValue({} as any);

      // Act
      const response = await request(app)
        .post(`/api/email/${queueId}/retry`)
        .expect(200);

      // Assert
      expect(response.body.success).toBe(true);
      expect(response.body.messageId).toMatch(/^mock-\d+$/);
      expect(mockEmailModel.incrementRetryCount).toHaveBeenCalledWith(queueId);
    });

    it('should handle email not found for retry', async () => {
      // Arrange
      const queueId = 'non-existent';
      mockEmailModel.getQueueEntry.mockResolvedValue(null);

      // Act
      const response = await request(app)
        .post(`/api/email/${queueId}/retry`)
        .expect(500);

      // Assert
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Email not found');
    });

    it('should handle email not in failed state', async () => {
      // Arrange
      const queueId = 'queue_123';
      const mockQueueEntry = {
        id: queueId,
        status: 'SENT',
        providerName: 'test-mock'
      };

      mockEmailModel.getQueueEntry.mockResolvedValue(mockQueueEntry as any);

      // Act
      const response = await request(app)
        .post(`/api/email/${queueId}/retry`)
        .expect(500);

      // Assert
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Email is not in failed state');
    });
  });

  describe('GET /api/email/stats/delivery', () => {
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
      const response = await request(app)
        .get('/api/email/stats/delivery')
        .expect(200);

      // Assert
      expect(response.body.success).toBe(true);
      expect(response.body.stats).toEqual(mockStats);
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
      const response = await request(app)
        .get('/api/email/stats/delivery?provider=test-mock&days=7')
        .expect(200);

      // Assert
      expect(response.body.success).toBe(true);
      expect(response.body.stats).toEqual(mockStats);
      expect(mockEmailModel.getDeliveryStats).toHaveBeenCalledWith('test-mock', 7);
    });
  });

  describe('GET /api/email/stats/queue', () => {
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
      const response = await request(app)
        .get('/api/email/stats/queue')
        .expect(200);

      // Assert
      expect(response.body.success).toBe(true);
      expect(response.body.stats).toEqual(mockStats);
    });
  });

  describe('POST /api/email/cleanup', () => {
    it('should cleanup old records successfully', async () => {
      // Arrange
      const mockResult = {
        queueEntries: 50,
        logEntries: 200
      };

      mockEmailModel.cleanupOldEntries.mockResolvedValue(50);
      mockEmailModel.cleanupOldLogs.mockResolvedValue(200);

      // Act
      const response = await request(app)
        .post('/api/email/cleanup')
        .expect(200);

      // Assert
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('Cleanup completed');
      expect(response.body.result).toEqual(mockResult);
    });
  });
});
