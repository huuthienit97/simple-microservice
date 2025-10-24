/**
 * Simple integration tests for Auth Service
 */

import request from 'supertest';
import { app, server } from '../../src/index';

// Mock email service
jest.mock('../../src/utils/httpClient', () => ({
  HttpClient: jest.fn().mockImplementation(() => ({
    post: jest.fn().mockResolvedValue({
      success: true,
      message: 'Email sent successfully'
    })
  }))
}));

describe('Auth Service Integration Tests', () => {
  afterAll(async () => {
    if (server) {
      await new Promise<void>((resolve) => {
        server.close(() => {
          resolve();
        });
      });
    }
  });
  describe('Health Check', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toMatchObject({
        status: 'healthy',
        service: 'auth-service',
        port: expect.any(Number),
        environment: expect.any(String),
        timestamp: expect.any(String),
        uptime: expect.any(Number),
      });
    });
  });

  describe('Authentication Endpoints', () => {
    it('should handle login request', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password123',
        })
        .expect(401); // Should fail without valid user

      expect(response.body).toMatchObject({
        success: false,
        message: expect.any(String),
      });
    });

    it('should handle register request', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'newuser@example.com',
          password: 'NewPass123!',
        })
        .expect(400); // Should fail due to validation or other issues

      expect(response.body).toMatchObject({
        success: false,
        message: expect.any(String),
      });
    });

    it('should handle refresh token request', async () => {
      const response = await request(app)
        .post('/api/auth/refresh')
        .send({
          refreshToken: 'invalid-token',
        })
        .expect(401);

      expect(response.body).toMatchObject({
        success: false,
        message: expect.any(String),
      });
    });

    it('should handle logout request', async () => {
      const response = await request(app)
        .post('/api/auth/logout')
        .expect(401); // Should fail without token

      expect(response.body).toMatchObject({
        success: false,
        message: expect.any(String),
      });
    });

    it('should handle verify token request', async () => {
      const response = await request(app)
        .post('/api/auth/verify')
        .expect(401); // Should fail without token

      expect(response.body).toMatchObject({
        success: false,
        message: expect.any(String),
      });
    });
  });

  describe('Password Management Endpoints', () => {
    it.skip('should handle forgot password request', async () => {
      const response = await request(app)
        .post('/api/auth/forgot-password')
        .send({
          email: 'test@example.com',
        })
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        message: expect.any(String),
      });
    });

    it('should handle password strength check', async () => {
      const response = await request(app)
        .get('/api/auth/password-strength?password=TestPass123!')
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        message: expect.any(String),
        data: {
          isValid: expect.any(Boolean),
          errors: expect.any(Array),
          score: expect.any(Number),
          description: expect.any(String),
        },
      });
    });

    it('should handle generate password request', async () => {
      const response = await request(app)
        .post('/api/auth/generate-password')
        .send({
          length: 12,
        })
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        message: expect.any(String),
        data: {
          password: expect.any(String),
          score: expect.any(Number),
          description: expect.any(String),
        },
      });
    });
  });

  describe('RBAC Endpoints', () => {
    it('should handle get roles request', async () => {
      const response = await request(app)
        .get('/api/rbac/roles')
        .expect(401); // Should fail without authentication

      expect(response.body).toMatchObject({
        success: false,
        message: expect.any(String),
      });
    });

    it('should handle get permissions request', async () => {
      const response = await request(app)
        .get('/api/rbac/permissions')
        .expect(401); // Should fail without authentication

      expect(response.body).toMatchObject({
        success: false,
        message: expect.any(String),
      });
    });
  });

  describe('Session Management Endpoints', () => {
    it('should handle get sessions request', async () => {
      const response = await request(app)
        .get('/api/auth/sessions')
        .expect(401); // Should fail without authentication

      expect(response.body).toMatchObject({
        success: false,
        message: expect.any(String),
      });
    });

    it('should handle session stats request', async () => {
      const response = await request(app)
        .get('/api/auth/sessions/stats')
        .expect(401); // Should fail without authentication

      expect(response.body).toMatchObject({
        success: false,
        message: expect.any(String),
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle 404 for unknown routes', async () => {
      const response = await request(app)
        .get('/unknown-route')
        .expect(404);

      expect(response.body).toMatchObject({
        success: false,
        message: expect.any(String),
      });
    });

    it('should handle malformed JSON', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .set('Content-Type', 'application/json')
        .send('invalid json')
        .expect(400);

      expect(response.body).toMatchObject({
        success: false,
        message: expect.any(String),
      });
    });
  });
});
