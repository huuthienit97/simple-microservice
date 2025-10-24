/**
 * User Service Integration Tests
 */

import axios from 'axios';

const USER_SERVICE_URL = process.env['USER_SERVICE_URL'] || 'http://localhost:6001';

describe('User Service Integration', () => {
  let testUserId: string;
  let authToken: string;

  afterAll(async () => {
    // Clean up test user
    if (testUserId) {
      try {
        await axios.delete(`${USER_SERVICE_URL}/users/${testUserId}`);
      } catch (error) {
        console.log('Cleanup error (expected):', error);
      }
    }
  });

  describe('User Registration', () => {
    test('1. Create new user successfully', async () => {
      const userData = {
        email: 'integration-test@example.com',
        firstName: 'Integration',
        lastName: 'Test',
        password: 'TestPassword123!',
        phone: '+1234567890'
      };

      const response = await axios.post(`${USER_SERVICE_URL}/users`, userData);
      
      expect(response.status).toBe(201);
      expect(response.data.user.email).toBe(userData.email);
      expect(response.data.user.firstName).toBe(userData.firstName);
      expect(response.data.user.lastName).toBe(userData.lastName);
      
      testUserId = response.data.user.id;
    });

    test('2. Create user with duplicate email should fail', async () => {
      const userData = {
        email: 'integration-test@example.com',
        firstName: 'Duplicate',
        lastName: 'User',
        password: 'TestPassword123!'
      };

      try {
        await axios.post(`${USER_SERVICE_URL}/users`, userData);
        fail('Should have thrown an error for duplicate email');
      } catch (error: any) {
        expect(error.response.status).toBe(400);
        expect(error.response.data.message).toContain('email');
      }
    });

    test('3. Create user with invalid email format should fail', async () => {
      const userData = {
        email: 'invalid-email',
        firstName: 'Invalid',
        lastName: 'Email',
        password: 'TestPassword123!'
      };

      try {
        await axios.post(`${USER_SERVICE_URL}/users`, userData);
        fail('Should have thrown an error for invalid email');
      } catch (error: any) {
        expect(error.response.status).toBe(400);
      }
    });
  });

  describe('User Authentication', () => {
    test('1. Login with valid credentials', async () => {
      const response = await axios.post(`${USER_SERVICE_URL}/auth/login`, {
        email: 'integration-test@example.com',
        password: 'TestPassword123!'
      });

      expect(response.status).toBe(200);
      expect(response.data.token).toBeTruthy();
      expect(response.data.user.email).toBe('integration-test@example.com');
      
      authToken = response.data.token;
    });

    test('2. Login with invalid password should fail', async () => {
      try {
        await axios.post(`${USER_SERVICE_URL}/auth/login`, {
          email: 'integration-test@example.com',
          password: 'WrongPassword'
        });
        fail('Should have thrown an error for invalid password');
      } catch (error: any) {
        expect(error.response.status).toBe(401);
      }
    });

    test('3. Login with non-existent email should fail', async () => {
      try {
        await axios.post(`${USER_SERVICE_URL}/auth/login`, {
          email: 'nonexistent@example.com',
          password: 'TestPassword123!'
        });
        fail('Should have thrown an error for non-existent email');
      } catch (error: any) {
        expect(error.response.status).toBe(401);
      }
    });
  });

  describe('User Profile Management', () => {
    test('1. Get user profile with valid token', async () => {
      const response = await axios.get(`${USER_SERVICE_URL}/users/profile`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });

      expect(response.status).toBe(200);
      expect(response.data.user.email).toBe('integration-test@example.com');
      expect(response.data.user.firstName).toBe('Integration');
    });

    test('2. Get user profile without token should fail', async () => {
      try {
        await axios.get(`${USER_SERVICE_URL}/users/profile`);
        fail('Should have thrown an error for missing token');
      } catch (error: any) {
        expect(error.response.status).toBe(401);
      }
    });

    test('3. Update user profile', async () => {
      const updateData = {
        firstName: 'Updated',
        lastName: 'Name',
        phone: '+9876543210'
      };

      const response = await axios.put(`${USER_SERVICE_URL}/users/profile`, updateData, {
        headers: { Authorization: `Bearer ${authToken}` }
      });

      expect(response.status).toBe(200);
      expect(response.data.user.firstName).toBe('Updated');
      expect(response.data.user.lastName).toBe('Name');
    });

    test('4. Change password', async () => {
      const passwordData = {
        currentPassword: 'TestPassword123!',
        newPassword: 'NewPassword123!'
      };

      const response = await axios.put(`${USER_SERVICE_URL}/users/password`, passwordData, {
        headers: { Authorization: `Bearer ${authToken}` }
      });

      expect(response.status).toBe(200);
      expect(response.data.message).toContain('password');
    });
  });

  describe('User Management', () => {
    test('1. Get all users (admin)', async () => {
      // This would require admin token
      try {
        const response = await axios.get(`${USER_SERVICE_URL}/users`);
        expect(response.status).toBe(200);
        expect(Array.isArray(response.data.users)).toBe(true);
      } catch (error: any) {
        // If not admin, should get 403
        expect(error.response.status).toBe(403);
      }
    });

    test('2. Get user by ID', async () => {
      const response = await axios.get(`${USER_SERVICE_URL}/users/${testUserId}`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });

      expect(response.status).toBe(200);
      expect(response.data.user.id).toBe(testUserId);
    });

    test('3. Delete user account', async () => {
      const response = await axios.delete(`${USER_SERVICE_URL}/users/${testUserId}`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });

      expect(response.status).toBe(200);
      expect(response.data.message).toContain('deleted');
    });
  });

  describe('Service Health', () => {
    test('1. Health check endpoint', async () => {
      const response = await axios.get(`${USER_SERVICE_URL}/health`);
      
      expect(response.status).toBe(200);
      expect(response.data.status).toBe('healthy');
      expect(response.data.service).toBe('user-service');
    });
  });
});
