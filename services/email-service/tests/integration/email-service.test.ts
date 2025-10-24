/**
 * Email Service Integration Tests
 */

import axios from 'axios';
import { PrismaClient } from '@prisma/client';

const EMAIL_SERVICE_URL = process.env['EMAIL_SERVICE_URL'] || 'http://localhost:6003';

const prisma = new PrismaClient();

describe('Email Service Integration', () => {
  let testEmailId: string;
  // let testTemplateId: string | undefined;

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
    await prisma.emailLog.deleteMany({
      where: { toEmail: { contains: 'test@example.com' } }
    });
    await prisma.emailQueue.deleteMany({
      where: { toEmail: { contains: 'test@example.com' } }
    });
    await prisma.$disconnect();
  });

  describe('Email Sending', () => {
    test('1. Send simple email', async () => {
      const emailData = {
        to: 'test@example.com',
        subject: 'Test Email',
        htmlContent: '<h1>Hello World</h1>',
        textContent: 'Hello World'
      };

      const response = await axios.post(`${EMAIL_SERVICE_URL}/emails/send`, emailData);
      
      expect(response.status).toBe(200);
      expect(response.data.success).toBe(true);
      expect(response.data.queueId).toBeTruthy();
      
      testEmailId = response.data.queueId;
    });

    test('2. Send email with template', async () => {
      // First create a template
      const templateData = {
        name: 'test-template',
        subject: 'Hello {{name}}',
        htmlTemplate: '<h1>Hello {{name}}</h1>',
        textTemplate: 'Hello {{name}}'
      };

      const templateResponse = await axios.post(`${EMAIL_SERVICE_URL}/templates`, templateData);
      expect(templateResponse.status).toBe(201);
      // testTemplateId = templateResponse.data.template.id;

      // Send email with template
      const emailData = {
        to: 'test@example.com',
        templateName: 'test-template',
        templateData: { name: 'John Doe' }
      };

      const response = await axios.post(`${EMAIL_SERVICE_URL}/emails/send-template`, emailData);
      
      expect(response.status).toBe(200);
      expect(response.data.success).toBe(true);
    });

    test('3. Send email with attachments', async () => {
      const emailData = {
        to: 'test@example.com',
        subject: 'Email with Attachments',
        htmlContent: '<h1>Check attachments</h1>',
        attachments: [
          {
            filename: 'test.txt',
            content: 'Hello World',
            contentType: 'text/plain'
          }
        ]
      };

      const response = await axios.post(`${EMAIL_SERVICE_URL}/emails/send`, emailData);
      
      expect(response.status).toBe(200);
      expect(response.data.success).toBe(true);
    });

    test('4. Send email with invalid data should fail', async () => {
      try {
        await axios.post(`${EMAIL_SERVICE_URL}/emails/send`, {
          to: 'invalid-email',
          subject: 'Test'
        });
        fail('Should have thrown an error for invalid email');
      } catch (error: any) {
        expect(error.response.status).toBe(400);
      }
    });
  });

  describe('Email Queue Management', () => {
    test('1. Get email queue', async () => {
      const response = await axios.get(`${EMAIL_SERVICE_URL}/queue`);
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data.queue)).toBe(true);
    });

    test('2. Process email queue', async () => {
      const response = await axios.post(`${EMAIL_SERVICE_URL}/queue/process`);
      
      expect(response.status).toBe(200);
      expect(response.data.successful).toBeGreaterThanOrEqual(0);
      expect(response.data.failed).toBeGreaterThanOrEqual(0);
    });

    test('3. Get email status', async () => {
      if (testEmailId) {
        const response = await axios.get(`${EMAIL_SERVICE_URL}/emails/${testEmailId}/status`);
        
        expect(response.status).toBe(200);
        expect(response.data.id).toBe(testEmailId);
        expect(response.data.status).toBeDefined();
      }
    });

    test('4. Retry failed emails', async () => {
      const response = await axios.post(`${EMAIL_SERVICE_URL}/queue/retry-failed`);
      
      expect(response.status).toBe(200);
      expect(response.data.retried).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Email Templates', () => {
    test('1. Create email template', async () => {
      const templateData = {
        name: 'welcome-template',
        subject: 'Welcome {{firstName}}',
        htmlTemplate: '<h1>Welcome {{firstName}} {{lastName}}</h1>',
        textTemplate: 'Welcome {{firstName}} {{lastName}}'
      };

      const response = await axios.post(`${EMAIL_SERVICE_URL}/templates`, templateData);
      
      expect(response.status).toBe(201);
      expect(response.data.template.name).toBe('welcome-template');
    });

    test('2. Get all templates', async () => {
      const response = await axios.get(`${EMAIL_SERVICE_URL}/templates`);
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data.templates)).toBe(true);
    });

    test('3. Get template by name', async () => {
      const response = await axios.get(`${EMAIL_SERVICE_URL}/templates/welcome-template`);
      
      expect(response.status).toBe(200);
      expect(response.data.template.name).toBe('welcome-template');
    });

    test('4. Update template', async () => {
      const updateData = {
        subject: 'Updated Welcome {{firstName}}',
        htmlTemplate: '<h1>Updated Welcome {{firstName}} {{lastName}}</h1>'
      };

      const response = await axios.put(`${EMAIL_SERVICE_URL}/templates/welcome-template`, updateData);
      
      expect(response.status).toBe(200);
      expect(response.data.template.subject).toBe('Updated Welcome {{firstName}}');
    });

    test('5. Render template', async () => {
      const renderData = {
        templateName: 'welcome-template',
        templateData: {
          firstName: 'John',
          lastName: 'Doe'
        }
      };

      const response = await axios.post(`${EMAIL_SERVICE_URL}/templates/render`, renderData);
      
      expect(response.status).toBe(200);
      expect(response.data.rendered.subject).toContain('John');
      expect(response.data.rendered.htmlContent).toContain('John Doe');
    });

    test('6. Delete template', async () => {
      const response = await axios.delete(`${EMAIL_SERVICE_URL}/templates/welcome-template`);
      
      expect(response.status).toBe(200);
      expect(response.data.message).toContain('deleted');
    });
  });

  describe('Email Providers', () => {
    test('1. Get all providers', async () => {
      const response = await axios.get(`${EMAIL_SERVICE_URL}/providers`);
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data.providers)).toBe(true);
    });

    test('2. Get provider status', async () => {
      const response = await axios.get(`${EMAIL_SERVICE_URL}/providers/status`);
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data.providers)).toBe(true);
    });

    test('3. Test provider connection', async () => {
      const response = await axios.post(`${EMAIL_SERVICE_URL}/providers/test-connection`, {
        providerName: 'gmail'
      });
      
      expect(response.status).toBe(200);
      expect(response.data.success).toBeDefined();
    });

    test('4. Switch active provider', async () => {
      const response = await axios.post(`${EMAIL_SERVICE_URL}/providers/switch`, {
        providerName: 'gmail'
      });
      
      expect(response.status).toBe(200);
      expect(response.data.message).toContain('switched');
    });
  });

  describe('Email Tracking', () => {
    test('1. Track email open', async () => {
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
        expect(response.data.success).toBe(true);
      }
    });

    test('2. Track email click', async () => {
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
        expect(response.data.success).toBe(true);
      }
    });

    test('3. Get tracking analytics', async () => {
      const response = await axios.get(`${EMAIL_SERVICE_URL}/tracking/analytics`);
      
      expect(response.status).toBe(200);
      expect(response.data).toHaveProperty('byEvent');
      expect(response.data).toHaveProperty('byDay');
      expect(response.data).toHaveProperty('topUrls');
    });

    test('4. Get email tracking events', async () => {
      const emailLog = await prisma.emailLog.findFirst({
        where: { status: 'SENT' }
      });

      if (emailLog) {
        const response = await axios.get(`${EMAIL_SERVICE_URL}/tracking/${(emailLog as any).trackingId}/events`);
        
        expect(response.status).toBe(200);
        expect(Array.isArray(response.data.events)).toBe(true);
      }
    });
  });

  describe('Rate Limiting', () => {
    test('1. Email rate limiting', async () => {
      const promises = [];
      
      // Send multiple emails quickly
      for (let i = 0; i < 20; i++) {
        promises.push(
          axios.post(`${EMAIL_SERVICE_URL}/emails/send`, {
            to: 'test@example.com',
            subject: `Test Email ${i}`,
            htmlContent: `<h1>Test Email ${i}</h1>`
          })
        );
      }

      const results = await Promise.allSettled(promises);
      
      // Some should be rate limited
      const rateLimited = results.filter(r => 
        r.status === 'rejected' && 
        (r as any).reason?.response?.status === 429
      ).length;
      
      expect(rateLimited).toBeGreaterThan(0);
    });

    test('2. Get rate limit status', async () => {
      const response = await axios.get(`${EMAIL_SERVICE_URL}/rate-limit/status`);
      
      expect(response.status).toBe(200);
      expect(response.data).toHaveProperty('limits');
      expect(response.data).toHaveProperty('usage');
    });
  });

  describe('Service Health', () => {
    test('1. Health check endpoint', async () => {
      const response = await axios.get(`${EMAIL_SERVICE_URL}/health`);
      
      expect(response.status).toBe(200);
      expect(response.data.status).toBe('healthy');
      expect(response.data.service).toBe('email-service');
    });

    test('2. Service metrics', async () => {
      const response = await axios.get(`${EMAIL_SERVICE_URL}/metrics`);
      
      expect(response.status).toBe(200);
      expect(response.data).toHaveProperty('emailsSent');
      expect(response.data).toHaveProperty('emailsQueued');
      expect(response.data).toHaveProperty('emailsFailed');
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
        fail('Should have thrown an error for invalid email');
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
        fail('Should have thrown an error for missing fields');
      } catch (error: any) {
        expect(error.response.status).toBe(400);
      }
    });

    test('3. Non-existent template', async () => {
      try {
        await axios.post(`${EMAIL_SERVICE_URL}/emails/send-template`, {
          to: 'test@example.com',
          templateName: 'non-existent-template',
          templateData: {}
        });
        fail('Should have thrown an error for non-existent template');
      } catch (error: any) {
        expect(error.response.status).toBe(404);
      }
    });
  });
});
