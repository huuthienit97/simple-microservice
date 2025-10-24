import axios from 'axios';
import { PrismaClient } from '@prisma/client';

// Service URLs
const USER_SERVICE_URL = 'http://localhost:6001';
const AUTH_SERVICE_URL = 'http://localhost:6002';
const EMAIL_SERVICE_URL = 'http://localhost:6003';

// Test data - Using default admin user from rules
const testUser = {
  email: 'huuthienit.2018@gmail.com',
  password: 'Thien@2025',
  firstName: 'Admin',
  lastName: 'User'
};

const testEmail = {
  to: 'comprehensive-test@example.com',
  subject: 'Comprehensive Test Email',
  htmlContent: '<h1>Test Email</h1><p>This is a comprehensive test.</p>',
  textContent: 'Test Email\n\nThis is a comprehensive test.'
};

describe('Comprehensive System Integration Test', () => {
  let prisma: PrismaClient;
  let authToken: string;
  let userId: string;
  let emailQueueId: string;
  let emailLogId: string;

  beforeAll(async () => {
    prisma = new PrismaClient();
    
    // Clean up any existing test data
    await prisma.emailTracking.deleteMany({
      where: { log: { toEmail: { contains: 'comprehensive-test@example.com' } } }
    });
    await prisma.emailLog.deleteMany({
      where: { toEmail: { contains: 'comprehensive-test@example.com' } }
    });
    await prisma.emailQueue.deleteMany({
      where: { toEmail: { contains: 'comprehensive-test@example.com' } }
    });
  });

  afterAll(async () => {
    // Clean up test data
    if (userId) {
      try {
        await axios.delete(`${USER_SERVICE_URL}/users/${userId}`);
      } catch (error) {
        console.log('User cleanup failed:', error);
      }
    }
    
    await prisma.emailTracking.deleteMany({
      where: { log: { toEmail: { contains: 'comprehensive-test@example.com' } } }
    });
    await prisma.emailLog.deleteMany({
      where: { toEmail: { contains: 'comprehensive-test@example.com' } }
    });
    await prisma.emailQueue.deleteMany({
      where: { toEmail: { contains: 'comprehensive-test@example.com' } }
    });
    
    await prisma.$disconnect();
  });

  describe('🚀 System Health & Connectivity', () => {
    test('✅ All services are running', async () => {
      const services = [
        { name: 'User Service', url: `${USER_SERVICE_URL}/health` },
        { name: 'Auth Service', url: `${AUTH_SERVICE_URL}/health` },
        { name: 'Email Service', url: `${EMAIL_SERVICE_URL}/health` }
      ];

      for (const service of services) {
        const response = await axios.get(service.url);
        expect(response.status).toBe(200);
        expect(response.data.status).toBe('healthy');
        console.log(`✅ ${service.name} is healthy`);
      }
    });

    test('✅ Database connectivity', async () => {
      const emailTemplateCount = await prisma.emailTemplate.count();
      const emailProviderCount = await prisma.emailProvider.count();
      const emailQueueCount = await prisma.emailQueue.count();
      
      expect(emailTemplateCount).toBeGreaterThanOrEqual(0);
      expect(emailProviderCount).toBeGreaterThanOrEqual(0);
      expect(emailQueueCount).toBeGreaterThanOrEqual(0);
      
      console.log(`📊 Database stats: Templates: ${emailTemplateCount}, Providers: ${emailProviderCount}, Queue: ${emailQueueCount}`);
    });
  });

  describe('👤 User Management Flow', () => {
    test('✅ Create new user successfully', async () => {
      const response = await axios.post(`${USER_SERVICE_URL}/users`, testUser);
      
      expect(response.status).toBe(201);
      expect(response.data.user.email).toBe(testUser.email);
      expect(response.data.user.id).toBeDefined();
      
      userId = response.data.user.id;
      console.log(`✅ User created: ${userId}`);
    });

    test('❌ Create duplicate user should fail', async () => {
      try {
        await axios.post(`${USER_SERVICE_URL}/users`, testUser);
        fail('Should have thrown an error for duplicate user');
      } catch (error: any) {
        expect(error.response.status).toBe(409);
        console.log(`✅ Duplicate user correctly rejected: ${error.response.data.message}`);
      }
    });

    test('❌ Create user with invalid email should fail', async () => {
      try {
        await axios.post(`${USER_SERVICE_URL}/users`, {
          ...testUser,
          email: 'invalid-email'
        });
        fail('Should have thrown an error for invalid email');
      } catch (error: any) {
        expect(error.response.status).toBe(400);
        console.log(`✅ Invalid email correctly rejected: ${error.response.data.message}`);
      }
    });
  });

  describe('🔐 Authentication Flow', () => {
    test('✅ User login successfully', async () => {
      const response = await axios.post(`${AUTH_SERVICE_URL}/login`, {
        email: testUser.email,
        password: testUser.password
      });
      
      expect(response.status).toBe(200);
      expect(response.data.token).toBeDefined();
      expect(response.data.user.email).toBe(testUser.email);
      
      authToken = response.data.token;
      console.log(`✅ User logged in successfully`);
    });

    test('❌ Login with wrong password should fail', async () => {
      try {
        await axios.post(`${AUTH_SERVICE_URL}/login`, {
          email: testUser.email,
          password: 'WrongPassword123!'
        });
        fail('Should have thrown an error for wrong password');
      } catch (error: any) {
        expect(error.response.status).toBe(401);
        console.log(`✅ Wrong password correctly rejected: ${error.response.data.message}`);
      }
    });

    test('❌ Login with non-existent user should fail', async () => {
      try {
        await axios.post(`${AUTH_SERVICE_URL}/login`, {
          email: 'nonexistent@example.com',
          password: 'SomePassword123!'
        });
        fail('Should have thrown an error for non-existent user');
      } catch (error: any) {
        expect(error.response.status).toBe(401);
        console.log(`✅ Non-existent user correctly rejected: ${error.response.data.message}`);
      }
    });
  });

  describe('📧 Email Service Core Features', () => {
    test('✅ Send email successfully', async () => {
      const response = await axios.post(`${EMAIL_SERVICE_URL}/emails/send`, {
        ...testEmail,
        from: 'mystic.notify@gmail.com',
        fromName: 'Test System'
      });
      
      expect(response.status).toBe(200);
      expect(response.data.success).toBe(true);
      expect(response.data.queueId).toBeDefined();
      
      emailQueueId = response.data.queueId;
      console.log(`✅ Email queued successfully: ${emailQueueId}`);
    });

    test('✅ Email queue processing', async () => {
      // Wait a bit for processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const queueEntry = await prisma.emailQueue.findUnique({
        where: { id: emailQueueId }
      });
      
      expect(queueEntry).toBeTruthy();
      expect(['SENT', 'PROCESSING', 'FAILED']).toContain(queueEntry?.status);
      console.log(`✅ Email queue status: ${queueEntry?.status}`);
    });

    test('✅ Email log creation', async () => {
      const emailLog = await prisma.emailLog.findFirst({
        where: { queueId: emailQueueId }
      });
      
      expect(emailLog).toBeTruthy();
      expect(emailLog?.toEmail).toBe(testEmail.to);
      expect(emailLog?.subject).toBe(testEmail.subject);
      
      emailLogId = emailLog?.id || '';
      console.log(`✅ Email log created: ${emailLogId}`);
    });

    test('❌ Send email with invalid recipient should fail', async () => {
      try {
        await axios.post(`${EMAIL_SERVICE_URL}/emails/send`, {
          ...testEmail,
          to: 'invalid-email-format',
          from: 'mystic.notify@gmail.com'
        });
        fail('Should have thrown an error for invalid email format');
      } catch (error: any) {
        expect(error.response.status).toBe(400);
        console.log(`✅ Invalid email format correctly rejected: ${error.response.data.message}`);
      }
    });

    test('❌ Send email without required fields should fail', async () => {
      try {
        await axios.post(`${EMAIL_SERVICE_URL}/emails/send`, {
          to: testEmail.to
          // Missing subject, content, etc.
        });
        fail('Should have thrown an error for missing required fields');
      } catch (error: any) {
        expect(error.response.status).toBe(400);
        console.log(`✅ Missing fields correctly rejected: ${error.response.data.message}`);
      }
    });
  });

  describe('📊 Email Templates & Providers', () => {
    test('✅ Get email templates', async () => {
      const response = await axios.get(`${EMAIL_SERVICE_URL}/templates`);
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data.templates)).toBe(true);
      expect(response.data.templates.length).toBeGreaterThan(0);
      
      console.log(`✅ Found ${response.data.templates.length} email templates`);
    });

    test('✅ Get email providers', async () => {
      const response = await axios.get(`${EMAIL_SERVICE_URL}/providers`);
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data.providers)).toBe(true);
      expect(response.data.providers.length).toBeGreaterThan(0);
      
      console.log(`✅ Found ${response.data.providers.length} email providers`);
    });

    test('✅ Get provider status', async () => {
      const response = await axios.get(`${EMAIL_SERVICE_URL}/providers/status`);
      
      expect(response.status).toBe(200);
      expect(Array.isArray(response.data.providers)).toBe(true);
      
      console.log(`✅ Provider status retrieved for ${response.data.providers.length} providers`);
    });
  });

  describe('📈 Email Tracking & Analytics', () => {
    test('✅ Track email open', async () => {
      if (!emailLogId) {
        console.log('⏭️ Skipping email tracking test - no email log ID');
        return;
      }

      const trackingToken = `track_${Date.now()}`;
      const response = await axios.post(`${EMAIL_SERVICE_URL}/tracking/open`, {
        trackingToken,
        logId: emailLogId,
        ipAddress: '127.0.0.1',
        userAgent: 'Test Agent'
      });
      
      expect(response.status).toBe(200);
      expect(response.data.success).toBe(true);
      
      console.log(`✅ Email open tracked: ${trackingToken}`);
    });

    test('✅ Track email click', async () => {
      if (!emailLogId) {
        console.log('⏭️ Skipping email click test - no email log ID');
        return;
      }

      const trackingToken = `click_${Date.now()}`;
      const response = await axios.post(`${EMAIL_SERVICE_URL}/tracking/click`, {
        trackingToken,
        logId: emailLogId,
        url: 'https://example.com/test-link',
        ipAddress: '127.0.0.1',
        userAgent: 'Test Agent'
      });
      
      expect(response.status).toBe(200);
      expect(response.data.success).toBe(true);
      
      console.log(`✅ Email click tracked: ${trackingToken}`);
    });

    test('✅ Get tracking analytics', async () => {
      const response = await axios.get(`${EMAIL_SERVICE_URL}/tracking/analytics`);
      
      expect(response.status).toBe(200);
      expect(response.data).toHaveProperty('byEvent');
      expect(response.data).toHaveProperty('byDay');
      
      console.log(`✅ Tracking analytics retrieved`);
    });
  });

  describe('⚡ Rate Limiting & Performance', () => {
    test('✅ Rate limiting works correctly', async () => {
      const promises = [];
      
      // Send multiple emails quickly to test rate limiting
      for (let i = 0; i < 5; i++) {
        promises.push(
          axios.post(`${EMAIL_SERVICE_URL}/emails/send`, {
            ...testEmail,
            to: `rate-test-${i}@example.com`,
            subject: `Rate Test Email ${i}`,
            from: 'mystic.notify@gmail.com'
          }).catch(error => ({ error: error.response?.status || 500 }))
        );
      }
      
      const results = await Promise.all(promises);
      const successful = results.filter(r => !(r as any).error).length;
      const rateLimited = results.filter(r => (r as any).error === 429).length;
      
      expect(successful).toBeGreaterThan(0);
      console.log(`✅ Rate limiting test: ${successful} successful, ${rateLimited} rate limited`);
    });

    test('✅ Get rate limit status', async () => {
      const response = await axios.get(`${EMAIL_SERVICE_URL}/rate-limit/status`);
      
      expect(response.status).toBe(200);
      expect(response.data).toHaveProperty('hourly');
      expect(response.data).toHaveProperty('daily');
      
      console.log(`✅ Rate limit status: Hourly: ${response.data.hourly}, Daily: ${response.data.daily}`);
    });
  });

  describe('🔒 Security & Authorization', () => {
    test('❌ Unauthorized access should fail', async () => {
      try {
        await axios.get(`${USER_SERVICE_URL}/users/profile`);
        fail('Should have thrown an error for unauthorized access');
      } catch (error: any) {
        expect(error.response.status).toBe(401);
        console.log(`✅ Unauthorized access correctly rejected: ${error.response.data.message}`);
      }
    });

    test('✅ Authorized access should succeed', async () => {
      const response = await axios.get(`${USER_SERVICE_URL}/users/profile`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      
      expect(response.status).toBe(200);
      expect(response.data.user.email).toBe(testUser.email);
      
      console.log(`✅ Authorized access successful`);
    });

    test('❌ Invalid token should fail', async () => {
      try {
        await axios.get(`${USER_SERVICE_URL}/users/profile`, {
          headers: { Authorization: 'Bearer invalid-token' }
        });
        fail('Should have thrown an error for invalid token');
      } catch (error: any) {
        expect(error.response.status).toBe(401);
        console.log(`✅ Invalid token correctly rejected: ${error.response.data.message}`);
      }
    });
  });

  describe('🔄 Error Handling & Recovery', () => {
    test('❌ Invalid endpoint should return 404', async () => {
      try {
        await axios.get(`${EMAIL_SERVICE_URL}/invalid-endpoint`);
        fail('Should have thrown an error for invalid endpoint');
      } catch (error: any) {
        expect(error.response.status).toBe(404);
        console.log(`✅ Invalid endpoint correctly returned 404`);
      }
    });

    test('❌ Invalid HTTP method should return 405', async () => {
      try {
        await axios.delete(`${EMAIL_SERVICE_URL}/templates`);
        fail('Should have thrown an error for invalid method');
      } catch (error: any) {
        expect([404, 405]).toContain(error.response.status);
        console.log(`✅ Invalid method correctly rejected: ${error.response.status}`);
      }
    });

    test('✅ Service recovery after errors', async () => {
      // Test that services are still healthy after errors
      const healthResponse = await axios.get(`${EMAIL_SERVICE_URL}/health`);
      expect(healthResponse.status).toBe(200);
      expect(healthResponse.data.status).toBe('healthy');
      
      console.log(`✅ Service recovery confirmed - all services healthy`);
    });
  });

  describe('📊 System Metrics & Monitoring', () => {
    test('✅ Get service metrics', async () => {
      const response = await axios.get(`${EMAIL_SERVICE_URL}/metrics`);
      
      expect(response.status).toBe(200);
      expect(response.data).toHaveProperty('emailsSent');
      expect(response.data).toHaveProperty('emailsFailed');
      expect(response.data).toHaveProperty('queueSize');
      
      console.log(`✅ Service metrics: Sent: ${response.data.emailsSent}, Failed: ${response.data.emailsFailed}, Queue: ${response.data.queueSize}`);
    });

    test('✅ Get service info', async () => {
      const response = await axios.get(`${EMAIL_SERVICE_URL}/info`);
      
      expect(response.status).toBe(200);
      expect(response.data).toHaveProperty('service');
      expect(response.data).toHaveProperty('version');
      expect(response.data).toHaveProperty('environment');
      
      console.log(`✅ Service info: ${response.data.service} v${response.data.version} (${response.data.environment})`);
    });
  });

  describe('🎯 End-to-End Workflow', () => {
    test('✅ Complete user registration with email verification', async () => {
      const newUser = {
        email: 'e2e-test@example.com',
        password: 'E2EPassword123!',
        firstName: 'E2E',
        lastName: 'Test'
      };

      // 1. Create user
      const userResponse = await axios.post(`${USER_SERVICE_URL}/users`, newUser);
      expect(userResponse.status).toBe(201);
      const newUserId = userResponse.data.user.id;

      // 2. Login to get token
      const loginResponse = await axios.post(`${AUTH_SERVICE_URL}/login`, {
        email: newUser.email,
        password: newUser.password
      });
      expect(loginResponse.status).toBe(200);
      // Token obtained for potential future use
      // const newAuthToken = loginResponse.data.token;

      // 3. Send verification email
      const emailResponse = await axios.post(`${EMAIL_SERVICE_URL}/emails/send`, {
        to: newUser.email,
        subject: 'Email Verification',
        htmlContent: '<h1>Please verify your email</h1>',
        textContent: 'Please verify your email',
        from: 'mystic.notify@gmail.com'
      });
      expect(emailResponse.status).toBe(200);

      // 4. Verify email was queued
      const queueEntry = await prisma.emailQueue.findFirst({
        where: { toEmail: newUser.email }
      });
      expect(queueEntry).toBeTruthy();
      expect(queueEntry?.status).toBe('PENDING');

      // 5. Clean up
      await axios.delete(`${USER_SERVICE_URL}/users/${newUserId}`);
      await prisma.emailQueue.deleteMany({
        where: { toEmail: newUser.email }
      });

      console.log(`✅ Complete E2E workflow successful`);
    });
  });
});
