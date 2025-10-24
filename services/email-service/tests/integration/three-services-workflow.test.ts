/**
 * Integration Tests for Three Services Workflow
 * Tests the complete flow between User Service, Auth Service, and Email Service
 */

import axios from 'axios';
import { PrismaClient } from '@prisma/client';

// Test configuration
const USER_SERVICE_URL = process.env['USER_SERVICE_URL'] || 'http://localhost:6001';
const AUTH_SERVICE_URL = process.env['AUTH_SERVICE_URL'] || 'http://localhost:6002';
const EMAIL_SERVICE_URL = process.env['EMAIL_SERVICE_URL'] || 'http://localhost:6003';

const prisma = new PrismaClient();

describe('Three Services Integration Workflow', () => {
  let testUser: any;
  let authToken: string;
  let emailQueueId: string;

  beforeAll(async () => {
    // Clean up test data
    await prisma.emailLog.deleteMany({
      where: { toEmail: { contains: 'test@example.com' } }
    });
    await prisma.emailQueue.deleteMany({
      where: { toEmail: { contains: 'test@example.com' } }
    });
  });

  afterAll(async () => {
    // Clean up test data
    if (testUser) {
      await axios.delete(`${USER_SERVICE_URL}/users/${testUser.id}`);
    }
    await prisma.emailLog.deleteMany({
      where: { toEmail: { contains: 'test@example.com' } }
    });
    await prisma.emailQueue.deleteMany({
      where: { toEmail: { contains: 'test@example.com' } }
    });
    await prisma.$disconnect();
  });

  describe('Complete User Registration Flow', () => {
    test('1. User Service - Create new user', async () => {
      const userData = {
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User',
        password: 'TestPassword123!',
        phone: '+1234567890'
      };

      const response = await axios.post(`${USER_SERVICE_URL}/users`, userData);
      
      expect(response.status).toBe(201);
      expect(response.data.user.email).toBe(userData.email);
      testUser = response.data.user;
    });

    test('2. Auth Service - User registration triggers email verification', async () => {
      // Check if email verification was triggered
      const emailQueue = await prisma.emailQueue.findFirst({
        where: {
          toEmail: 'test@example.com',
          subject: { contains: 'verification' }
        },
        orderBy: { createdAt: 'desc' }
      });

      expect(emailQueue).toBeTruthy();
      expect(emailQueue?.status).toBe('PENDING');
      emailQueueId = emailQueue?.id || '';
    });

    test('3. Email Service - Process verification email', async () => {
      // Trigger email processing
      const response = await axios.post(`${EMAIL_SERVICE_URL}/queue/process`);
      
      expect(response.status).toBe(200);
      expect(response.data.successful).toBeGreaterThan(0);
    });

    test('4. Email Service - Check email was sent', async () => {
      const emailLog = await prisma.emailLog.findFirst({
        where: { queueId: emailQueueId }
      });

      expect(emailLog).toBeTruthy();
      expect(emailLog?.status).toBe('SENT');
    });
  });

  describe('Password Reset Flow', () => {
    test('1. Auth Service - Request password reset', async () => {
      const response = await axios.post(`${AUTH_SERVICE_URL}/password/reset-request`, {
        email: 'test@example.com'
      });

      expect(response.status).toBe(200);
      expect(response.data.message).toContain('reset');
    });

    test('2. Email Service - Password reset email queued', async () => {
      const emailQueue = await prisma.emailQueue.findFirst({
        where: {
          toEmail: 'test@example.com',
          subject: { contains: 'reset' }
        },
        orderBy: { createdAt: 'desc' }
      });

      expect(emailQueue).toBeTruthy();
      expect(emailQueue?.status).toBe('PENDING');
    });

    test('3. Email Service - Process password reset email', async () => {
      const response = await axios.post(`${EMAIL_SERVICE_URL}/queue/process`);
      
      expect(response.status).toBe(200);
    });
  });

  describe('User Login Flow', () => {
    test('1. Auth Service - User login', async () => {
      const response = await axios.post(`${AUTH_SERVICE_URL}/login`, {
        email: 'test@example.com',
        password: 'TestPassword123!'
      });

      expect(response.status).toBe(200);
      expect(response.data.token).toBeTruthy();
      authToken = response.data.token;
    });

    test('2. User Service - Get user profile with token', async () => {
      const response = await axios.get(`${USER_SERVICE_URL}/users/profile`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });

      expect(response.status).toBe(200);
      expect(response.data.user.email).toBe('test@example.com');
    });
  });

  describe('Email Service Features', () => {
    test('1. Send custom email', async () => {
      const emailData = {
        to: 'test@example.com',
        subject: 'Test Email',
        htmlContent: '<h1>Test Email</h1>',
        textContent: 'Test Email'
      };

      const response = await axios.post(`${EMAIL_SERVICE_URL}/emails/send`, emailData);
      
      expect(response.status).toBe(200);
      expect(response.data.success).toBe(true);
    });

    test('2. Get email templates', async () => {
      const response = await axios.get(`${EMAIL_SERVICE_URL}/templates`);
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data.templates)).toBe(true);
    });

    test('3. Get email providers status', async () => {
      const response = await axios.get(`${EMAIL_SERVICE_URL}/providers/status`);
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data.providers)).toBe(true);
    });
  });

  describe('Service Health Checks', () => {
    test('1. User Service health check', async () => {
      const response = await axios.get(`${USER_SERVICE_URL}/health`);
      
      expect(response.status).toBe(200);
      expect(response.data.status).toBe('healthy');
    });

    test('2. Auth Service health check', async () => {
      const response = await axios.get(`${AUTH_SERVICE_URL}/health`);
      
      expect(response.status).toBe(200);
      expect(response.data.status).toBe('healthy');
    });

    test('3. Email Service health check', async () => {
      const response = await axios.get(`${EMAIL_SERVICE_URL}/health`);
      
      expect(response.status).toBe(200);
      expect(response.data.status).toBe('healthy');
    });
  });

  describe('Error Handling', () => {
    test('1. Invalid email format', async () => {
      try {
        await axios.post(`${EMAIL_SERVICE_URL}/emails/send`, {
          to: 'invalid-email',
          subject: 'Test',
          htmlContent: '<h1>Test</h1>'
        });
      } catch (error: any) {
        expect(error.response.status).toBe(400);
      }
    });

    test('2. Missing required fields', async () => {
      try {
        await axios.post(`${EMAIL_SERVICE_URL}/emails/send`, {
          to: 'test@example.com'
          // Missing subject and content
        });
      } catch (error: any) {
        expect(error.response.status).toBe(400);
      }
    });

    test('3. Unauthorized access', async () => {
      try {
        await axios.get(`${USER_SERVICE_URL}/users/profile`);
      } catch (error: any) {
        expect(error.response.status).toBe(401);
      }
    });
  });

  describe('Rate Limiting', () => {
    test('1. Email rate limiting', async () => {
      const promises = [];
      
      // Send multiple emails quickly to test rate limiting
      for (let i = 0; i < 10; i++) {
        promises.push(
          axios.post(`${EMAIL_SERVICE_URL}/emails/send`, {
            to: 'test@example.com',
            subject: `Test Email ${i}`,
            htmlContent: `<h1>Test Email ${i}</h1>`
          })
        );
      }

      const results = await Promise.allSettled(promises);
      
      // Some should succeed, some might be rate limited
      const successful = results.filter(r => r.status === 'fulfilled').length;
      expect(successful).toBeGreaterThan(0);
    });
  });

  describe('Email Tracking', () => {
    test('1. Track email opens', async () => {
      // Get a sent email
      const emailLog = await prisma.emailLog.findFirst({
        where: { status: 'SENT' }
      });

      if (emailLog) {
        const response = await axios.post(`${EMAIL_SERVICE_URL}/tracking/open`, {
          trackingId: (emailLog as any).trackingId,
          userAgent: 'Test Agent',
          ipAddress: '127.0.0.1'
        });

        expect(response.status).toBe(200);
      }
    });

    test('2. Track email clicks', async () => {
      const emailLog = await prisma.emailLog.findFirst({
        where: { status: 'SENT' }
      });

      if (emailLog) {
        const response = await axios.post(`${EMAIL_SERVICE_URL}/tracking/click`, {
          trackingId: (emailLog as any).trackingId,
          url: 'https://example.com',
          userAgent: 'Test Agent',
          ipAddress: '127.0.0.1'
        });

        expect(response.status).toBe(200);
      }
    });

    test('3. Get tracking analytics', async () => {
      const response = await axios.get(`${EMAIL_SERVICE_URL}/tracking/analytics`);
      
      expect(response.status).toBe(200);
      expect(response.data).toHaveProperty('byEvent');
      expect(response.data).toHaveProperty('byDay');
    });
  });
});
