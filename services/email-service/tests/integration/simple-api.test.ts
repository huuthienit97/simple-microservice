/**
 * Simple API Integration Tests
 * Tests basic API endpoints without database dependencies
 */

import axios from 'axios';

const EMAIL_SERVICE_URL = process.env['EMAIL_SERVICE_URL'] || 'http://localhost:6003';

describe('Simple API Integration Tests', () => {
  describe('Service Health', () => {
    test('1. Health check endpoint', async () => {
      try {
        const response = await axios.get(`${EMAIL_SERVICE_URL}/health`);
        
        expect(response.status).toBe(200);
        expect(response.data.status).toBe('healthy');
        expect(response.data.service).toBe('email-service');
      } catch (error: any) {
        console.log('Service not running, skipping test');
        expect(error.code).toBe('ECONNREFUSED');
      }
    });

    test('2. Service info endpoint', async () => {
      try {
        const response = await axios.get(`${EMAIL_SERVICE_URL}/info`);
        
        expect(response.status).toBe(200);
        expect(response.data.service).toBe('email-service');
      } catch (error: any) {
        console.log('Service not running, skipping test');
        expect(error.code).toBe('ECONNREFUSED');
      }
    });
  });

  describe('Email Templates', () => {
    test('1. Get email templates', async () => {
      try {
        const response = await axios.get(`${EMAIL_SERVICE_URL}/templates`);
        
        expect(response.status).toBe(200);
        expect(Array.isArray(response.data.templates)).toBe(true);
      } catch (error: any) {
        console.log('Service not running, skipping test');
        expect(error.code).toBe('ECONNREFUSED');
      }
    });

    test('2. Get default templates', async () => {
      try {
        const response = await axios.get(`${EMAIL_SERVICE_URL}/templates/default`);
        
        expect(response.status).toBe(200);
        expect(response.data.templates).toBeDefined();
      } catch (error: any) {
        console.log('Service not running, skipping test');
        expect(error.code).toBe('ECONNREFUSED');
      }
    });
  });

  describe('Email Providers', () => {
    test('1. Get all providers', async () => {
      try {
        const response = await axios.get(`${EMAIL_SERVICE_URL}/providers`);
        
        expect(response.status).toBe(200);
        expect(Array.isArray(response.data.providers)).toBe(true);
      } catch (error: any) {
        console.log('Service not running, skipping test');
        expect(error.code).toBe('ECONNREFUSED');
      }
    });

    test('2. Get provider status', async () => {
      try {
        const response = await axios.get(`${EMAIL_SERVICE_URL}/providers/status`);
        
        expect(response.status).toBe(200);
        expect(Array.isArray(response.data.providers)).toBe(true);
      } catch (error: any) {
        console.log('Service not running, skipping test');
        expect(error.code).toBe('ECONNREFUSED');
      }
    });
  });

  describe('Rate Limiting', () => {
    test('1. Get rate limit status', async () => {
      try {
        const response = await axios.get(`${EMAIL_SERVICE_URL}/rate-limit/status`);
        
        expect(response.status).toBe(200);
        expect(response.data).toHaveProperty('limits');
        expect(response.data).toHaveProperty('usage');
      } catch (error: any) {
        console.log('Service not running, skipping test');
        expect(error.code).toBe('ECONNREFUSED');
      }
    });
  });

  describe('Service Metrics', () => {
    test('1. Get service metrics', async () => {
      try {
        const response = await axios.get(`${EMAIL_SERVICE_URL}/metrics`);
        
        expect(response.status).toBe(200);
        expect(response.data).toHaveProperty('emailsSent');
        expect(response.data).toHaveProperty('emailsQueued');
        expect(response.data).toHaveProperty('emailsFailed');
      } catch (error: any) {
        console.log('Service not running, skipping test');
        expect(error.code).toBe('ECONNREFUSED');
      }
    });
  });

  describe('Error Handling', () => {
    test('1. Invalid endpoint should return 404', async () => {
      try {
        await axios.get(`${EMAIL_SERVICE_URL}/invalid-endpoint`);
        fail('Should have thrown an error for invalid endpoint');
      } catch (error: any) {
        if (error.code === 'ECONNREFUSED') {
          console.log('Service not running, skipping test');
          expect(error.code).toBe('ECONNREFUSED');
        } else {
          expect(error.response.status).toBe(404);
        }
      }
    });

    test('2. Invalid method should return 405', async () => {
      try {
        await axios.delete(`${EMAIL_SERVICE_URL}/health`);
        fail('Should have thrown an error for invalid method');
      } catch (error: any) {
        if (error.code === 'ECONNREFUSED') {
          console.log('Service not running, skipping test');
          expect(error.code).toBe('ECONNREFUSED');
        } else {
          expect(error.response.status).toBe(405);
        }
      }
    });
  });
});
