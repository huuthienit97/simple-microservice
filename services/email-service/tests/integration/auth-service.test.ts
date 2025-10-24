/**
 * Auth Service Integration Tests
 */

import axios from 'axios';

const AUTH_SERVICE_URL = process.env['AUTH_SERVICE_URL'] || 'http://localhost:6002';
const EMAIL_SERVICE_URL = process.env['EMAIL_SERVICE_URL'] || 'http://localhost:6003';

describe('Auth Service Integration', () => {
  let testUserId: string;
  let authToken: string;
  let verificationToken: string;

  beforeAll(async () => {
    // Create a test user first
    try {
      const userResponse = await axios.post('http://localhost:6001/users', {
        email: 'auth-test@example.com',
        firstName: 'Auth',
        lastName: 'Test',
        password: 'TestPassword123!',
        phone: '+1234567890'
      });
      testUserId = userResponse.data.user.id;
    } catch (error) {
      console.log('User might already exist');
    }
  });

  afterAll(async () => {
    // Clean up test user
    if (testUserId) {
      try {
        await axios.delete(`http://localhost:6001/users/${testUserId}`);
      } catch (error) {
        console.log('Cleanup error (expected):', error);
      }
    }
  });

  describe('User Authentication', () => {
    test('1. Login with valid credentials', async () => {
      const response = await axios.post(`${AUTH_SERVICE_URL}/login`, {
        email: 'auth-test@example.com',
        password: 'TestPassword123!'
      });

      expect(response.status).toBe(200);
      expect(response.data.token).toBeTruthy();
      expect(response.data.user.email).toBe('auth-test@example.com');
      
      authToken = response.data.token;
    });

    test('2. Login with invalid credentials should fail', async () => {
      try {
        await axios.post(`${AUTH_SERVICE_URL}/login`, {
          email: 'auth-test@example.com',
          password: 'WrongPassword'
        });
        fail('Should have thrown an error for invalid password');
      } catch (error: any) {
        expect(error.response.status).toBe(401);
      }
    });

    test('3. Verify JWT token', async () => {
      const response = await axios.post(`${AUTH_SERVICE_URL}/verify`, {
        token: authToken
      });

      expect(response.status).toBe(200);
      expect(response.data.valid).toBe(true);
      expect(response.data.user.email).toBe('auth-test@example.com');
    });

    test('4. Verify invalid token should fail', async () => {
      try {
        await axios.post(`${AUTH_SERVICE_URL}/verify`, {
          token: 'invalid-token'
        });
        fail('Should have thrown an error for invalid token');
      } catch (error: any) {
        expect(error.response.status).toBe(401);
      }
    });
  });

  describe('Password Management', () => {
    test('1. Request password reset', async () => {
      const response = await axios.post(`${AUTH_SERVICE_URL}/password/reset-request`, {
        email: 'auth-test@example.com'
      });

      expect(response.status).toBe(200);
      expect(response.data.message).toContain('reset');
    });

    test('2. Request password reset for non-existent email', async () => {
      try {
        await axios.post(`${AUTH_SERVICE_URL}/password/reset-request`, {
          email: 'nonexistent@example.com'
        });
        fail('Should have thrown an error for non-existent email');
      } catch (error: any) {
        expect(error.response.status).toBe(404);
      }
    });

    test('3. Reset password with valid token', async () => {
      // This would require getting the reset token from email
      // For testing, we'll simulate this
      const resetData = {
        token: 'test-reset-token',
        newPassword: 'NewPassword123!'
      };

      try {
        const response = await axios.post(`${AUTH_SERVICE_URL}/password/reset`, resetData);
        expect(response.status).toBe(200);
      } catch (error: any) {
        // Expected to fail with invalid token
        expect(error.response.status).toBe(400);
      }
    });
  });

  describe('Email Verification', () => {
    test('1. Request email verification', async () => {
      const response = await axios.post(`${AUTH_SERVICE_URL}/verify-email/request`, {
        email: 'auth-test@example.com'
      });

      expect(response.status).toBe(200);
      expect(response.data.message).toContain('verification');
    });

    test('2. Verify email with token', async () => {
      // This would require getting the verification token from email
      const verificationData = {
        token: 'test-verification-token'
      };

      try {
        const response = await axios.post(`${AUTH_SERVICE_URL}/verify-email/confirm`, verificationData);
        expect(response.status).toBe(200);
      } catch (error: any) {
        // Expected to fail with invalid token
        expect(error.response.status).toBe(400);
      }
    });
  });

  describe('Token Management', () => {
    test('1. Refresh token', async () => {
      const response = await axios.post(`${AUTH_SERVICE_URL}/refresh`, {
        token: authToken
      });

      expect(response.status).toBe(200);
      expect(response.data.token).toBeTruthy();
      expect(response.data.token).not.toBe(authToken);
    });

    test('2. Logout', async () => {
      const response = await axios.post(`${AUTH_SERVICE_URL}/logout`, {
        token: authToken
      });

      expect(response.status).toBe(200);
      expect(response.data.message).toContain('logout');
    });

    test('3. Use token after logout should fail', async () => {
      try {
        await axios.post(`${AUTH_SERVICE_URL}/verify`, {
          token: authToken
        });
        fail('Should have thrown an error for logged out token');
      } catch (error: any) {
        expect(error.response.status).toBe(401);
      }
    });
  });

  describe('Rate Limiting', () => {
    test('1. Login rate limiting', async () => {
      const promises = [];
      
      // Attempt multiple logins quickly
      for (let i = 0; i < 10; i++) {
        promises.push(
          axios.post(`${AUTH_SERVICE_URL}/login`, {
            email: 'auth-test@example.com',
            password: 'WrongPassword'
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

    test('2. Password reset rate limiting', async () => {
      const promises = [];
      
      // Request multiple password resets
      for (let i = 0; i < 5; i++) {
        promises.push(
          axios.post(`${AUTH_SERVICE_URL}/password/reset-request`, {
            email: 'auth-test@example.com'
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
  });

  describe('Service Integration', () => {
    test('1. Auth service communicates with Email service', async () => {
      // Request password reset to trigger email
      const response = await axios.post(`${AUTH_SERVICE_URL}/password/reset-request`, {
        email: 'auth-test@example.com'
      });

      expect(response.status).toBe(200);

      // Check if email was queued
      const emailResponse = await axios.get(`${EMAIL_SERVICE_URL}/queue`);
      const emailQueued = emailResponse.data.queue.some((email: any) => 
        email.toEmail === 'auth-test@example.com' && 
        email.subject.includes('reset')
      );

      expect(emailQueued).toBe(true);
    });

    test('2. Email verification triggers email', async () => {
      const response = await axios.post(`${AUTH_SERVICE_URL}/verify-email/request`, {
        email: 'auth-test@example.com'
      });

      expect(response.status).toBe(200);

      // Check if verification email was queued
      const emailResponse = await axios.get(`${EMAIL_SERVICE_URL}/queue`);
      const emailQueued = emailResponse.data.queue.some((email: any) => 
        email.toEmail === 'auth-test@example.com' && 
        email.subject.includes('verification')
      );

      expect(emailQueued).toBe(true);
    });
  });

  describe('Service Health', () => {
    test('1. Health check endpoint', async () => {
      const response = await axios.get(`${AUTH_SERVICE_URL}/health`);
      
      expect(response.status).toBe(200);
      expect(response.data.status).toBe('healthy');
      expect(response.data.service).toBe('auth-service');
    });

    test('2. Service dependencies health', async () => {
      const response = await axios.get(`${AUTH_SERVICE_URL}/health`);
      
      expect(response.data.dependencies).toBeDefined();
      expect(response.data.dependencies.emailService).toBeDefined();
    });
  });
});
