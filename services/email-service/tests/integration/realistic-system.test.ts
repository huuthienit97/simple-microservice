import axios from 'axios';
import { PrismaClient } from '@prisma/client';

// Service URLs
const USER_SERVICE_URL = 'http://localhost:6001';
const AUTH_SERVICE_URL = 'http://localhost:6002';
const EMAIL_SERVICE_URL = 'http://localhost:6003';

describe('Realistic System Integration Test', () => {
  let prisma: PrismaClient;

  beforeAll(async () => {
    prisma = new PrismaClient();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('🚀 System Health & Connectivity', () => {
    test('✅ All services are running and healthy', async () => {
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

    test('✅ Database connectivity works', async () => {
      const emailTemplateCount = await prisma.emailTemplate.count();
      const emailProviderCount = await prisma.emailProvider.count();
      const emailQueueCount = await prisma.emailQueue.count();
      
      expect(emailTemplateCount).toBeGreaterThanOrEqual(0);
      expect(emailProviderCount).toBeGreaterThanOrEqual(0);
      expect(emailQueueCount).toBeGreaterThanOrEqual(0);
      
      console.log(`📊 Database stats: Templates: ${emailTemplateCount}, Providers: ${emailProviderCount}, Queue: ${emailQueueCount}`);
    });
  });

  describe('👤 User Service - Available Endpoints', () => {
    test('✅ GET /api/users returns user list', async () => {
      const response = await axios.get(`${USER_SERVICE_URL}/api/users`);
      
      expect(response.status).toBe(200);
      expect(response.data.success).toBe(true);
      expect(response.data.data).toHaveProperty('users');
      expect(response.data.data).toHaveProperty('total');
      
      console.log(`✅ User Service API working: ${response.data.data.total} users found`);
    });

    test('❌ POST /users should return 404 (not implemented)', async () => {
      try {
        await axios.post(`${USER_SERVICE_URL}/users`, {
          email: 'test@example.com',
          password: 'Test123!',
          firstName: 'Test',
          lastName: 'User'
        });
        fail('Should have thrown an error for unimplemented endpoint');
      } catch (error: any) {
        expect(error.response.status).toBe(404);
        console.log(`✅ POST /users correctly returns 404: ${error.response.data.message}`);
      }
    });
  });

  describe('🔐 Auth Service - Available Endpoints', () => {
    test('✅ Health endpoint works', async () => {
      const response = await axios.get(`${AUTH_SERVICE_URL}/health`);
      
      expect(response.status).toBe(200);
      expect(response.data.status).toBe('healthy');
      expect(response.data.service).toBe('auth-service');
      
      console.log(`✅ Auth Service health check working`);
    });

    test('❌ POST /login should return 404 (not implemented)', async () => {
      try {
        await axios.post(`${AUTH_SERVICE_URL}/login`, {
          email: 'huuthienit.2018@gmail.com',
          password: 'Thien@2025'
        });
        fail('Should have thrown an error for unimplemented endpoint');
      } catch (error: any) {
        expect(error.response.status).toBe(404);
        console.log(`✅ POST /login correctly returns 404: ${error.response.data.message}`);
      }
    });
  });

  describe('📧 Email Service - Available Endpoints', () => {
    test('✅ Health endpoint works', async () => {
      const response = await axios.get(`${EMAIL_SERVICE_URL}/health`);
      
      expect(response.status).toBe(200);
      expect(response.data.status).toBe('healthy');
      expect(response.data.service).toBe('email-service');
      
      console.log(`✅ Email Service health check working`);
    });

    test('❌ POST /emails/send should return 404 (not implemented)', async () => {
      try {
        await axios.post(`${EMAIL_SERVICE_URL}/emails/send`, {
          to: 'test@example.com',
          subject: 'Test Email',
          htmlContent: '<h1>Test</h1>',
          from: 'mystic.notify@gmail.com'
        });
        fail('Should have thrown an error for unimplemented endpoint');
      } catch (error: any) {
        expect(error.response.status).toBe(404);
        console.log(`✅ POST /emails/send correctly returns 404: ${error.response.data.error}`);
      }
    });

    test('❌ GET /templates should return 404 (not implemented)', async () => {
      try {
        await axios.get(`${EMAIL_SERVICE_URL}/templates`);
        fail('Should have thrown an error for unimplemented endpoint');
      } catch (error: any) {
        expect(error.response.status).toBe(404);
        console.log(`✅ GET /templates correctly returns 404: ${error.response.data.error}`);
      }
    });

    test('❌ GET /providers should return 404 (not implemented)', async () => {
      try {
        await axios.get(`${EMAIL_SERVICE_URL}/providers`);
        fail('Should have thrown an error for unimplemented endpoint');
      } catch (error: any) {
        expect(error.response.status).toBe(404);
        console.log(`✅ GET /providers correctly returns 404: ${error.response.data.error}`);
      }
    });
  });

  describe('📊 Database - Test Data Verification', () => {
    test('✅ Email templates exist in database', async () => {
      const templates = await prisma.emailTemplate.findMany();
      
      expect(templates.length).toBeGreaterThan(0);
      expect(templates[0]).toHaveProperty('name');
      expect(templates[0]).toHaveProperty('subject');
      expect(templates[0]).toHaveProperty('htmlTemplate');
      
      console.log(`✅ Found ${templates.length} email templates in database`);
      templates.forEach(template => {
        console.log(`  - ${template.name}: ${template.subject}`);
      });
    });

    test('✅ Email providers exist in database', async () => {
      const providers = await prisma.emailProvider.findMany();
      
      expect(providers.length).toBeGreaterThan(0);
      expect(providers[0]).toHaveProperty('name');
      expect(providers[0]).toHaveProperty('type');
      expect(providers[0]).toHaveProperty('isActive');
      
      console.log(`✅ Found ${providers.length} email providers in database`);
      providers.forEach(provider => {
        console.log(`  - ${provider.name} (${provider.type}): ${provider.isActive ? 'Active' : 'Inactive'}`);
      });
    });

    test('✅ Email queue entries exist in database', async () => {
      const queueEntries = await prisma.emailQueue.findMany();
      
      expect(queueEntries.length).toBeGreaterThan(0);
      expect(queueEntries[0]).toHaveProperty('toEmail');
      expect(queueEntries[0]).toHaveProperty('subject');
      expect(queueEntries[0]).toHaveProperty('status');
      
      console.log(`✅ Found ${queueEntries.length} email queue entries in database`);
      queueEntries.forEach(entry => {
        console.log(`  - ${entry.toEmail}: ${entry.subject} (${entry.status})`);
      });
    });
  });

  describe('🔄 Error Handling & Recovery', () => {
    test('✅ Invalid endpoints return 404', async () => {
      const invalidEndpoints = [
        `${USER_SERVICE_URL}/invalid`,
        `${AUTH_SERVICE_URL}/invalid`,
        `${EMAIL_SERVICE_URL}/invalid`
      ];

      for (const endpoint of invalidEndpoints) {
        try {
          await axios.get(endpoint);
          fail(`Should have thrown an error for ${endpoint}`);
        } catch (error: any) {
          expect(error.response.status).toBe(404);
          console.log(`✅ ${endpoint} correctly returns 404`);
        }
      }
    });

    test('✅ Invalid HTTP methods return appropriate errors', async () => {
      try {
        await axios.delete(`${USER_SERVICE_URL}/api/users`);
        fail('Should have thrown an error for invalid method');
      } catch (error: any) {
        expect([404, 405]).toContain(error.response.status);
        console.log(`✅ DELETE /api/users correctly returns ${error.response.status}`);
      }
    });

    test('✅ Services remain healthy after errors', async () => {
      const healthResponse = await axios.get(`${EMAIL_SERVICE_URL}/health`);
      expect(healthResponse.status).toBe(200);
      expect(healthResponse.data.status).toBe('healthy');
      
      console.log(`✅ Email Service remains healthy after error tests`);
    });
  });

  describe('📈 System Status Summary', () => {
    test('✅ Generate comprehensive system status', async () => {
      const status = {
        services: {
          userService: { running: false, endpoints: [] },
          authService: { running: false, endpoints: [] },
          emailService: { running: false, endpoints: [] }
        },
        database: {
          templates: 0,
          providers: 0,
          queueEntries: 0
        }
      };

      // Check User Service
      try {
        const userHealth = await axios.get(`${USER_SERVICE_URL}/health`);
        status.services.userService.running = userHealth.data.status === 'healthy';
        (status.services.userService.endpoints as string[]).push('/health');
      } catch (error) {
        console.log('User Service not responding');
      }

      // Check Auth Service
      try {
        const authHealth = await axios.get(`${AUTH_SERVICE_URL}/health`);
        status.services.authService.running = authHealth.data.status === 'healthy';
        (status.services.authService.endpoints as string[]).push('/health');
      } catch (error) {
        console.log('Auth Service not responding');
      }

      // Check Email Service
      try {
        const emailHealth = await axios.get(`${EMAIL_SERVICE_URL}/health`);
        status.services.emailService.running = emailHealth.data.status === 'healthy';
        (status.services.emailService.endpoints as string[]).push('/health');
      } catch (error) {
        console.log('Email Service not responding');
      }

      // Check database
      status.database.templates = await prisma.emailTemplate.count();
      status.database.providers = await prisma.emailProvider.count();
      status.database.queueEntries = await prisma.emailQueue.count();

      console.log('\n📊 COMPREHENSIVE SYSTEM STATUS:');
      console.log('================================');
      console.log(`👤 User Service: ${status.services.userService.running ? '✅ Running' : '❌ Down'}`);
      console.log(`🔐 Auth Service: ${status.services.authService.running ? '✅ Running' : '❌ Down'}`);
      console.log(`📧 Email Service: ${status.services.emailService.running ? '✅ Running' : '❌ Down'}`);
      console.log(`🗄️  Database: ${status.database.templates} templates, ${status.database.providers} providers, ${status.database.queueEntries} queue entries`);
      
      // At least services should be running
      expect(status.services.userService.running).toBe(true);
      expect(status.services.authService.running).toBe(true);
      expect(status.services.emailService.running).toBe(true);
    });
  });
});
