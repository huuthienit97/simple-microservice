/**
 * Unit tests for PasswordService
 */

import { PasswordService } from '../../src/services/passwordService';

// Mock bcryptjs
jest.mock('bcryptjs', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

describe('PasswordService', () => {
  let passwordService: PasswordService;

  beforeEach(() => {
    passwordService = new PasswordService();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('hashPassword', () => {
    it('should hash password with bcrypt', async () => {
      const password = 'testpassword';
      const hashedPassword = 'hashedpassword';

      const bcrypt = require('bcryptjs');
      bcrypt.hash.mockResolvedValue(hashedPassword);

      const result = await passwordService.hashPassword(password);

      expect(result).toBe(hashedPassword);
      expect(bcrypt.hash).toHaveBeenCalledWith(password, 10);
    });
  });

  describe('verifyPassword', () => {
    it('should verify correct password', async () => {
      const password = 'testpassword';
      const hash = 'hashedpassword';

      const bcrypt = require('bcryptjs');
      bcrypt.compare.mockResolvedValue(true);

      const result = await passwordService.verifyPassword(password, hash);

      expect(result).toBe(true);
      expect(bcrypt.compare).toHaveBeenCalledWith(password, hash);
    });

    it('should reject incorrect password', async () => {
      const password = 'wrongpassword';
      const hash = 'hashedpassword';

      const bcrypt = require('bcryptjs');
      bcrypt.compare.mockResolvedValue(false);

      const result = await passwordService.verifyPassword(password, hash);

      expect(result).toBe(false);
      expect(bcrypt.compare).toHaveBeenCalledWith(password, hash);
    });
  });

  describe('validatePasswordStrength', () => {
    it('should validate strong password', () => {
      const password = 'StrongPass123!';

      const result = passwordService.validatePasswordStrength(password);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject weak password', () => {
      const password = 'weak';

      const result = passwordService.validatePasswordStrength(password);

      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should reject password without uppercase', () => {
      const password = 'weakpass123!';

      const result = passwordService.validatePasswordStrength(password);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Password must contain at least one uppercase letter');
    });

    it('should reject password without lowercase', () => {
      const password = 'WEAKPASS123!';

      const result = passwordService.validatePasswordStrength(password);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Password must contain at least one lowercase letter');
    });

    it('should reject password without number', () => {
      const password = 'WeakPass!';

      const result = passwordService.validatePasswordStrength(password);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Password must contain at least one number');
    });

    it('should reject password without special character', () => {
      const password = 'WeakPass123';

      const result = passwordService.validatePasswordStrength(password);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Password must contain at least one special character');
    });

    it('should reject password that is too short', () => {
      const password = 'Weak1!';

      const result = passwordService.validatePasswordStrength(password);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Password must be at least 8 characters long');
    });

    it('should reject password that is too long', () => {
      const password = 'A'.repeat(129);

      const result = passwordService.validatePasswordStrength(password);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Password must be no more than 128 characters long');
    });

    it('should reject password with repeated characters', () => {
      const password = 'AAA123!';

      const result = passwordService.validatePasswordStrength(password);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Password cannot contain more than 2 consecutive identical characters');
    });
  });

  describe('generateRandomPassword', () => {
    it('should generate password with default length', () => {
      const password = passwordService.generateRandomPassword();

      expect(password).toBeDefined();
      expect(typeof password).toBe('string');
      expect(password.length).toBe(12);
    });

    it('should generate password with custom length', () => {
      const length = 16;
      const password = passwordService.generateRandomPassword(length);

      expect(password).toBeDefined();
      expect(typeof password).toBe('string');
      expect(password.length).toBe(length);
    });

    it('should generate password with all required character types', () => {
      const password = passwordService.generateRandomPassword();

      // Check for uppercase
      expect(/[A-Z]/.test(password)).toBe(true);
      // Check for lowercase
      expect(/[a-z]/.test(password)).toBe(true);
      // Check for number
      expect(/\d/.test(password)).toBe(true);
      // Check for special character
      expect(/[!@#$%^&*]/.test(password)).toBe(true);
    });
  });

  describe('getPasswordStrengthScore', () => {
    it('should return high score for strong password', () => {
      const password = 'VeryStrongPassword123!@#';

      const score = passwordService.getPasswordStrengthScore(password);

      expect(score).toBeGreaterThan(7);
    });

    it('should return low score for weak password', () => {
      const password = 'weak';

      const score = passwordService.getPasswordStrengthScore(password);

      expect(score).toBeLessThan(4);
    });

    it('should return medium score for medium password', () => {
      const password = 'MediumPass123';

      const score = passwordService.getPasswordStrengthScore(password);

      expect(score).toBeGreaterThan(4);
      expect(score).toBeLessThan(8);
    });
  });

  describe('getPasswordStrengthDescription', () => {
    it('should return correct description for score', () => {
      expect(passwordService.getPasswordStrengthDescription(1)).toBe('Very Weak');
      expect(passwordService.getPasswordStrengthDescription(3)).toBe('Weak');
      expect(passwordService.getPasswordStrengthDescription(5)).toBe('Fair');
      expect(passwordService.getPasswordStrengthDescription(7)).toBe('Good');
      expect(passwordService.getPasswordStrengthDescription(9)).toBe('Strong');
    });
  });
});
