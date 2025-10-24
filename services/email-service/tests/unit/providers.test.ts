/**
 * Email Providers Unit Tests
 */

import { GmailProvider } from '../../src/providers/GmailProvider';
import { SendGridProvider } from '../../src/providers/SendGridProvider';
import { AWSSESProvider } from '../../src/providers/AWSSESProvider';
import { SMTPProvider } from '../../src/providers/SMTPProvider';
import { MockProvider } from '../../src/providers/MockProvider';
import { ProviderFactory } from '../../src/providers/ProviderFactory';

// Mock nodemailer
jest.mock('nodemailer', () => ({
  createTransport: jest.fn().mockReturnValue({
    sendMail: jest.fn(),
    verify: jest.fn()
  })
}));

// Mock AWS SDK
jest.mock('@aws-sdk/client-ses', () => ({
  SESClient: jest.fn().mockImplementation(() => ({
    send: jest.fn()
  })),
  SendEmailCommand: jest.fn()
}));

// Mock SendGrid
jest.mock('@sendgrid/mail', () => ({
  setApiKey: jest.fn(),
  send: jest.fn()
}));

describe('Email Providers', () => {
  describe('GmailProvider', () => {
    let gmailProvider: GmailProvider;

    beforeEach(() => {
      gmailProvider = new GmailProvider({
        user: 'test@gmail.com',
        appPassword: 'test-app-password',
        fromName: 'Test App'
      });
    });

    it('should initialize with correct configuration', () => {
      expect(gmailProvider.name).toBe('gmail');
      expect(gmailProvider.type).toBe('GMAIL');
      expect(gmailProvider.isReady()).toBe(true);
    });

    it('should send email successfully', async () => {
      // Arrange
      const emailData = {
        to: 'recipient@example.com',
        subject: 'Test Email',
        htmlContent: '<h1>Test</h1>',
        textContent: 'Test',
        from: 'test@gmail.com',
        replyTo: 'noreply@example.com'
      };

      const mockTransporter = {
        sendMail: jest.fn().mockResolvedValue({
          messageId: 'msg_123',
          response: '250 2.0.0 OK'
        })
      };

      // Mock nodemailer createTransport
      const nodemailer = require('nodemailer');
      nodemailer.createTransport.mockReturnValue(mockTransporter);

      // Act
      const result = await gmailProvider.sendEmail(emailData);

      // Assert
      expect(result.success).toBe(true);
      expect(result.messageId).toBe('msg_123');
      expect(result.provider).toBe('gmail');
      expect(mockTransporter.sendMail).toHaveBeenCalledWith({
        from: 'Test App <test@gmail.com>',
        to: 'recipient@example.com',
        subject: 'Test Email',
        html: '<h1>Test</h1>',
        text: 'Test',
        replyTo: 'noreply@example.com'
      });
    });

    it('should handle send email failure', async () => {
      // Arrange
      const emailData = {
        to: 'recipient@example.com',
        subject: 'Test Email',
        htmlContent: '<h1>Test</h1>'
      };

      const mockTransporter = {
        sendMail: jest.fn().mockRejectedValue(new Error('SMTP error'))
      };

      const nodemailer = require('nodemailer');
      nodemailer.createTransport.mockReturnValue(mockTransporter);

      // Act
      const result = await gmailProvider.sendEmail(emailData);

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toContain('SMTP error');
    });

    it('should test connection successfully', async () => {
      // Arrange
      const mockTransporter = {
        verify: jest.fn().mockResolvedValue(true)
      };

      const nodemailer = require('nodemailer');
      nodemailer.createTransport.mockReturnValue(mockTransporter);

      // Act
      const result = await gmailProvider.testConnection();

      // Assert
      expect(result).toBe(true);
      expect(mockTransporter.verify).toHaveBeenCalled();
    });

    it('should handle connection test failure', async () => {
      // Arrange
      const mockTransporter = {
        verify: jest.fn().mockRejectedValue(new Error('Connection failed'))
      };

      const nodemailer = require('nodemailer');
      nodemailer.createTransport.mockReturnValue(mockTransporter);

      // Act
      const result = await gmailProvider.testConnection();

      // Assert
      expect(result).toBe(false);
    });
  });

  describe('SendGridProvider', () => {
    let sendGridProvider: SendGridProvider;

    beforeEach(() => {
      sendGridProvider = new SendGridProvider({
        apiKey: 'test-api-key',
        fromEmail: 'noreply@example.com',
        fromName: 'Test App'
      });
    });

    it('should initialize with correct configuration', () => {
      expect(sendGridProvider.name).toBe('sendgrid');
      expect(sendGridProvider.type).toBe('SENDGRID');
      expect(sendGridProvider.isReady()).toBe(true);
    });

    it('should send email successfully', async () => {
      // Arrange
      const emailData = {
        to: 'recipient@example.com',
        subject: 'Test Email',
        htmlContent: '<h1>Test</h1>',
        textContent: 'Test'
      };

      const mockSendGrid = require('@sendgrid/mail');
      mockSendGrid.send.mockResolvedValue([{
        statusCode: 202,
        body: { message_id: 'msg_123' }
      }]);

      // Act
      const result = await sendGridProvider.sendEmail(emailData);

      // Assert
      expect(result.success).toBe(true);
      expect(result.messageId).toBe('msg_123');
      expect(result.provider).toBe('sendgrid');
      expect(mockSendGrid.send).toHaveBeenCalledWith({
        to: 'recipient@example.com',
        from: 'Test App <noreply@example.com>',
        subject: 'Test Email',
        html: '<h1>Test</h1>',
        text: 'Test'
      });
    });

    it('should handle send email failure', async () => {
      // Arrange
      const emailData = {
        to: 'recipient@example.com',
        subject: 'Test Email',
        htmlContent: '<h1>Test</h1>'
      };

      const mockSendGrid = require('@sendgrid/mail');
      mockSendGrid.send.mockRejectedValue(new Error('SendGrid error'));

      // Act
      const result = await sendGridProvider.sendEmail(emailData);

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toContain('SendGrid error');
    });
  });

  describe('AWSSESProvider', () => {
    let awsSesProvider: AWSSESProvider;

    beforeEach(() => {
      awsSesProvider = new AWSSESProvider({
        accessKeyId: 'test-access-key',
        secretAccessKey: 'test-secret-key',
        region: 'us-east-1',
        fromEmail: 'noreply@example.com',
        fromName: 'Test App'
      });
    });

    it('should initialize with correct configuration', () => {
      expect(awsSesProvider.name).toBe('aws-ses');
      expect(awsSesProvider.type).toBe('AWS_SES');
      expect(awsSesProvider.isReady()).toBe(true);
    });

    it('should send email successfully', async () => {
      // Arrange
      const emailData = {
        to: 'recipient@example.com',
        subject: 'Test Email',
        htmlContent: '<h1>Test</h1>',
        textContent: 'Test'
      };

      const mockSESClient = {
        send: jest.fn().mockResolvedValue({
          MessageId: 'msg_123'
        })
      };

      const { SESClient } = require('@aws-sdk/client-ses');
      SESClient.mockImplementation(() => mockSESClient);

      // Act
      const result = await awsSesProvider.sendEmail(emailData);

      // Assert
      expect(result.success).toBe(true);
      expect(result.messageId).toBe('msg_123');
      expect(result.provider).toBe('aws-ses');
      expect(mockSESClient.send).toHaveBeenCalled();
    });

    it('should handle send email failure', async () => {
      // Arrange
      const emailData = {
        to: 'recipient@example.com',
        subject: 'Test Email',
        htmlContent: '<h1>Test</h1>'
      };

      const mockSESClient = {
        send: jest.fn().mockRejectedValue(new Error('AWS SES error'))
      };

      const { SESClient } = require('@aws-sdk/client-ses');
      SESClient.mockImplementation(() => mockSESClient);

      // Act
      const result = await awsSesProvider.sendEmail(emailData);

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toContain('AWS SES error');
    });
  });

  describe('SMTPProvider', () => {
    let smtpProvider: SMTPProvider;

    beforeEach(() => {
      smtpProvider = new SMTPProvider({
        host: 'smtp.example.com',
        port: 587,
        secure: false,
        user: 'test@example.com',
        password: 'test-password',
        fromEmail: 'noreply@example.com',
        fromName: 'Test App'
      });
    });

    it('should initialize with correct configuration', () => {
      expect(smtpProvider.name).toBe('smtp');
      expect(smtpProvider.type).toBe('SMTP');
      expect(smtpProvider.isReady()).toBe(true);
    });

    it('should send email successfully', async () => {
      // Arrange
      const emailData = {
        to: 'recipient@example.com',
        subject: 'Test Email',
        htmlContent: '<h1>Test</h1>',
        textContent: 'Test'
      };

      const mockTransporter = {
        sendMail: jest.fn().mockResolvedValue({
          messageId: 'msg_123',
          response: '250 2.0.0 OK'
        })
      };

      const nodemailer = require('nodemailer');
      nodemailer.createTransport.mockReturnValue(mockTransporter);

      // Act
      const result = await smtpProvider.sendEmail(emailData);

      // Assert
      expect(result.success).toBe(true);
      expect(result.messageId).toBe('msg_123');
      expect(result.provider).toBe('smtp');
      expect(mockTransporter.sendMail).toHaveBeenCalledWith({
        from: 'Test App <noreply@example.com>',
        to: 'recipient@example.com',
        subject: 'Test Email',
        html: '<h1>Test</h1>',
        text: 'Test'
      });
    });

    it('should handle send email failure', async () => {
      // Arrange
      const emailData = {
        to: 'recipient@example.com',
        subject: 'Test Email',
        htmlContent: '<h1>Test</h1>'
      };

      const mockTransporter = {
        sendMail: jest.fn().mockRejectedValue(new Error('SMTP error'))
      };

      const nodemailer = require('nodemailer');
      nodemailer.createTransport.mockReturnValue(mockTransporter);

      // Act
      const result = await smtpProvider.sendEmail(emailData);

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toContain('SMTP error');
    });
  });

  describe('MockProvider', () => {
    let mockProvider: MockProvider;

    beforeEach(() => {
      mockProvider = new MockProvider('test-mock');
    });

    it('should initialize with correct configuration', () => {
      expect(mockProvider.name).toBe('test-mock');
      expect(mockProvider.type).toBe('MOCK');
      expect(mockProvider.isReady()).toBe(true);
    });

    it('should send email successfully', async () => {
      // Arrange
      const emailData = {
        to: 'recipient@example.com',
        subject: 'Test Email',
        htmlContent: '<h1>Test</h1>',
        textContent: 'Test'
      };

      // Act
      const result = await mockProvider.sendEmail(emailData);

      // Assert
      expect(result.success).toBe(true);
      expect(result.messageId).toMatch(/^mock-\d+$/);
      expect(result.provider).toBe('test-mock');
    });

    it('should test connection successfully', async () => {
      // Act
      const result = await mockProvider.testConnection();

      // Assert
      expect(result).toBe(true);
    });
  });

  describe('ProviderFactory', () => {
    it('should create Gmail provider', () => {
      // Act
      const provider = ProviderFactory.createProvider('GMAIL', {
        user: 'test@gmail.com',
        appPassword: 'test-password',
        fromName: 'Test App'
      });

      // Assert
      expect(provider).toBeInstanceOf(GmailProvider);
      expect(provider.type).toBe('GMAIL');
    });

    it('should create SendGrid provider', () => {
      // Act
      const provider = ProviderFactory.createProvider('SENDGRID', {
        apiKey: 'test-api-key',
        fromEmail: 'noreply@example.com',
        fromName: 'Test App'
      });

      // Assert
      expect(provider).toBeInstanceOf(SendGridProvider);
      expect(provider.type).toBe('SENDGRID');
    });

    it('should create AWS SES provider', () => {
      // Act
      const provider = ProviderFactory.createProvider('AWS_SES', {
        accessKeyId: 'test-access-key',
        secretAccessKey: 'test-secret-key',
        region: 'us-east-1',
        fromEmail: 'noreply@example.com',
        fromName: 'Test App'
      });

      // Assert
      expect(provider).toBeInstanceOf(AWSSESProvider);
      expect(provider.type).toBe('AWS_SES');
    });

    it('should create SMTP provider', () => {
      // Act
      const provider = ProviderFactory.createProvider('SMTP', {
        host: 'smtp.example.com',
        port: 587,
        secure: false,
        user: 'test@example.com',
        password: 'test-password',
        fromEmail: 'noreply@example.com',
        fromName: 'Test App'
      });

      // Assert
      expect(provider).toBeInstanceOf(SMTPProvider);
      expect(provider.type).toBe('SMTP');
    });

    it('should create Mock provider', () => {
      // Act
      const provider = ProviderFactory.createProvider('MOCK', {
        name: 'test-mock'
      });

      // Assert
      expect(provider).toBeInstanceOf(MockProvider);
      expect(provider.type).toBe('MOCK');
    });

    it('should throw error for unsupported provider type', () => {
      // Act & Assert
      expect(() => {
        ProviderFactory.createProvider('UNSUPPORTED' as any, {});
      }).toThrow('Unsupported provider type: UNSUPPORTED');
    });
  });

  describe('Provider Capabilities', () => {
    it('should return Gmail capabilities', () => {
      const provider = new GmailProvider({
        user: 'test@gmail.com',
        appPassword: 'test-password',
        fromName: 'Test App'
      });

      const capabilities = provider.getCapabilities();

      expect(capabilities).toEqual({
        supportsHtml: true,
        supportsText: true,
        supportsAttachments: true,
        supportsTracking: true,
        supportsTemplates: false,
        maxRecipients: 100,
        rateLimit: {
          perHour: 500,
          perDay: 10000
        }
      });
    });

    it('should return SendGrid capabilities', () => {
      const provider = new SendGridProvider({
        apiKey: 'test-api-key',
        fromEmail: 'noreply@example.com',
        fromName: 'Test App'
      });

      const capabilities = provider.getCapabilities();

      expect(capabilities).toEqual({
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
      });
    });

    it('should return AWS SES capabilities', () => {
      const provider = new AWSSESProvider({
        accessKeyId: 'test-access-key',
        secretAccessKey: 'test-secret-key',
        region: 'us-east-1',
        fromEmail: 'noreply@example.com',
        fromName: 'Test App'
      });

      const capabilities = provider.getCapabilities();

      expect(capabilities).toEqual({
        supportsHtml: true,
        supportsText: true,
        supportsAttachments: true,
        supportsTracking: false,
        supportsTemplates: false,
        maxRecipients: 50,
        rateLimit: {
          perHour: 200,
          perDay: 20000
        }
      });
    });

    it('should return SMTP capabilities', () => {
      const provider = new SMTPProvider({
        host: 'smtp.example.com',
        port: 587,
        secure: false,
        user: 'test@example.com',
        password: 'test-password',
        fromEmail: 'noreply@example.com',
        fromName: 'Test App'
      });

      const capabilities = provider.getCapabilities();

      expect(capabilities).toEqual({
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
      });
    });

    it('should return Mock capabilities', () => {
      const provider = new MockProvider('test-mock');

      const capabilities = provider.getCapabilities();

      expect(capabilities).toEqual({
        supportsHtml: true,
        supportsText: true,
        supportsAttachments: true,
        supportsTracking: false,
        supportsTemplates: false,
        maxRecipients: 1000,
        rateLimit: {
          perHour: 1000,
          perDay: 10000
        }
      });
    });
  });
});
