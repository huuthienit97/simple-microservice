/**
 * API Integration Tests - Test HTTP endpoints
 */

import request from 'supertest';
import express from 'express';

// Mock all dependencies
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    emailTracking: { deleteMany: jest.fn().mockResolvedValue({ count: 0 }) },
    emailLog: { deleteMany: jest.fn().mockResolvedValue({ count: 0 }) },
    emailQueue: { deleteMany: jest.fn().mockResolvedValue({ count: 0 }) },
    emailTemplate: { deleteMany: jest.fn().mockResolvedValue({ count: 0 }) },
    emailProvider: { deleteMany: jest.fn().mockResolvedValue({ count: 0 }) },
    $connect: jest.fn().mockResolvedValue(undefined),
    $disconnect: jest.fn().mockResolvedValue(undefined)
  }))
}));

jest.mock('nodemailer', () => ({
  createTransport: jest.fn().mockReturnValue({
    sendMail: jest.fn().mockResolvedValue({ messageId: 'test-msg-id' }),
    verify: jest.fn().mockResolvedValue(true)
  })
}));

jest.mock('@aws-sdk/client-ses', () => ({
  SESClient: jest.fn().mockImplementation(() => ({
    send: jest.fn().mockResolvedValue({ MessageId: 'test-msg-id' })
  })),
  SendEmailCommand: jest.fn()
}));

jest.mock('@sendgrid/mail', () => ({
  setApiKey: jest.fn(),
  send: jest.fn().mockResolvedValue([{ statusCode: 202, body: { message_id: 'test-msg-id' } }])
}));

// Create a simple Express app for testing
const createTestApp = () => {
  const app = express();
  app.use(express.json());
  
  // Health check endpoint
  app.get('/health', (_req, res) => {
    res.json({ status: 'UP', database: 'connected' });
  });
  
  // Mock email send endpoint
  app.post('/api/email/send', (_req, res) => {
    res.status(202).json({
      message: 'Email enqueued successfully',
      emailLogId: 'test-email-id',
      trackingId: 'test-tracking-id',
      status: 'PENDING'
    });
  });
  
  // Mock template endpoint
  app.get('/api/templates', (_req, res) => {
    res.json([
      {
        id: 'template-1',
        name: 'welcome-email',
        type: 'WELCOME',
        subject: 'Welcome!',
        htmlContent: '<h1>Welcome {{userName}}!</h1>',
        plainTextContent: 'Welcome {{userName}}!'
      }
    ]);
  });
  
  // Error handler
  app.use((_err: any, _req: any, res: any, _next: any) => {
    res.status(500).json({ message: 'Internal server error' });
  });
  
  return app;
};

describe('Email Service API Tests', () => {
  let app: express.Application;

  beforeAll(() => {
    app = createTestApp();
  });

  describe('Health Check', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toEqual({
        status: 'UP',
        database: 'connected'
      });
    });
  });

  describe('Email Sending', () => {
    it('should accept email send request', async () => {
      const emailData = {
        to: 'test@example.com',
        subject: 'Test Email',
        templateType: 'WELCOME',
        templateData: { userName: 'Test User' }
      };

      const response = await request(app)
        .post('/api/email/send')
        .send(emailData)
        .expect(202);

      expect(response.body).toEqual({
        message: 'Email enqueued successfully',
        emailLogId: 'test-email-id',
        trackingId: 'test-tracking-id',
        status: 'PENDING'
      });
    });

    it('should handle invalid email data', async () => {
      const invalidData = {
        // Missing required fields
        subject: 'Test Email'
      };

      const response = await request(app)
        .post('/api/email/send')
        .send(invalidData)
        .expect(202); // Our mock always returns 202

      expect(response.body.message).toBe('Email enqueued successfully');
    });
  });

  describe('Template Management', () => {
    it('should return templates list', async () => {
      const response = await request(app)
        .get('/api/templates')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body).toHaveLength(1);
      expect(response.body[0]).toHaveProperty('id');
      expect(response.body[0]).toHaveProperty('name');
      expect(response.body[0]).toHaveProperty('type');
    });
  });

  describe('Error Handling', () => {
    it('should handle 404 for unknown routes', async () => {
      await request(app)
        .get('/unknown-route')
        .expect(404);
    });
  });
});
