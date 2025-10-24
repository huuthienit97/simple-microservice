/**
 * Server Integration Test - Test server startup and basic functionality
 */

import request from 'supertest';

// Mock all dependencies
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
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

// Mock the queue processor
jest.mock('../../src/workers/queueProcessor', () => ({
  startQueueProcessor: jest.fn()
}));

describe('Email Service Server Tests', () => {
  let app: any;

  beforeAll(async () => {
    // Import the app after mocking
    const { default: expressApp } = await import('../../src/index');
    app = expressApp;
  });

  describe('Server Startup', () => {
    it('should start server successfully', () => {
      expect(app).toBeDefined();
      expect(typeof app).toBe('function');
    });
  });

  describe('Health Check Endpoint', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toHaveProperty('status');
      expect(response.body).toHaveProperty('database');
    });
  });

  describe('API Routes', () => {
    it('should handle email routes', async () => {
      // Test that email routes are mounted
      const response = await request(app)
        .post('/api/email/send')
        .send({
          to: 'test@example.com',
          subject: 'Test',
          templateType: 'WELCOME',
          templateData: { userName: 'Test' }
        });

      // Should not return 404 (route exists)
      expect(response.status).not.toBe(404);
    });

    it('should handle template routes', async () => {
      const response = await request(app)
        .get('/api/templates');

      // Should not return 404 (route exists)
      expect(response.status).not.toBe(404);
    });

    it('should handle provider routes', async () => {
      const response = await request(app)
        .get('/api/providers');

      // Should not return 404 (route exists)
      expect(response.status).not.toBe(404);
    });

    it('should handle tracking routes', async () => {
      const response = await request(app)
        .get('/api/track/test-tracking-id');

      // Should not return 404 (route exists)
      expect(response.status).not.toBe(404);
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
