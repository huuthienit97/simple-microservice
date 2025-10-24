import { randomBytes, createHash } from 'crypto';

// Test helper utilities
export class TestHelpers {
  
  // Generate random email
  static generateTestEmail(prefix: string = 'test'): string {
    const timestamp = Date.now();
    const random = randomBytes(4).toString('hex');
    return `${prefix}-${timestamp}-${random}@test.com`;
  }
  
  // Generate random string
  static generateRandomString(length: number = 10): string {
    return randomBytes(length).toString('hex');
  }
  
  // Generate random number
  static generateRandomNumber(min: number = 1, max: number = 1000): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  
  // Generate test user data
  static generateTestUser(overrides: any = {}) {
    return {
      email: this.generateTestEmail('user'),
      name: `Test User ${this.generateRandomString(5)}`,
      role: 'user',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...overrides
    };
  }
  
  // Generate test auth data
  static generateTestAuth(overrides: any = {}) {
    return {
      email: this.generateTestEmail('auth'),
      passwordHash: this.hashPassword('testpassword123'),
      isVerified: false,
      verificationToken: this.generateRandomString(32),
      resetToken: null,
      resetTokenExpiry: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...overrides
    };
  }
  
  // Generate test order data
  static generateTestOrder(overrides: any = {}) {
    return {
      email: this.generateTestEmail('order'),
      total: this.generateRandomNumber(10, 1000),
      status: 'pending',
      items: [
        {
          name: 'Test Product',
          price: 100,
          quantity: 1
        }
      ],
      createdAt: new Date(),
      updatedAt: new Date(),
      ...overrides
    };
  }
  
  // Hash password for testing
  static hashPassword(password: string): string {
    return createHash('sha256').update(password).digest('hex');
  }
  
  // Generate JWT payload
  static generateJwtPayload(overrides: any = {}) {
    return {
      userId: this.generateRandomString(24),
      email: this.generateTestEmail('jwt'),
      role: 'user',
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 3600, // 1 hour
      ...overrides
    };
  }
  
  // Generate API response
  static generateApiResponse(data: any = {}, status: number = 200) {
    return {
      success: status >= 200 && status < 300,
      status,
      data,
      message: status >= 200 && status < 300 ? 'Success' : 'Error',
      timestamp: new Date().toISOString()
    };
  }
  
  // Generate error response
  static generateErrorResponse(message: string, status: number = 400) {
    return {
      success: false,
      status,
      error: {
        message,
        code: this.getErrorCode(status)
      },
      timestamp: new Date().toISOString()
    };
  }
  
  // Get error code from status
  static getErrorCode(status: number): string {
    const codes: Record<number, string> = {
      400: 'BAD_REQUEST',
      401: 'UNAUTHORIZED',
      403: 'FORBIDDEN',
      404: 'NOT_FOUND',
      409: 'CONFLICT',
      422: 'VALIDATION_ERROR',
      500: 'INTERNAL_SERVER_ERROR'
    };
    
    return codes[status] || 'UNKNOWN_ERROR';
  }
  
  // Wait for async operation
  static async wait(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
  
  // Retry async operation
  static async retry<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3,
    delay: number = 100
  ): Promise<T> {
    let lastError: Error;
    
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error as Error;
        if (i < maxRetries - 1) {
          await this.wait(delay * Math.pow(2, i)); // Exponential backoff
        }
      }
    }
    
    throw lastError!;
  }
  
  // Generate test database URL
  static generateTestDatabaseUrl(serviceName: string): string {
    const baseUrl = process.env.NEON_BASE_DATABASE_URL || 'postgresql://test:test@localhost:5432';
    return `${baseUrl}/${serviceName}-test`;
  }
  
  // Generate test service URL
  static generateTestServiceUrl(port: number): string {
    return `http://localhost:${port}`;
  }
  
  // Validate email format
  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
  
  // Validate UUID format
  static isValidUUID(uuid: string): boolean {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(uuid);
  }
  
  // Generate UUID v4
  static generateUUID(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
}

// Export commonly used helpers
export const {
  generateTestEmail,
  generateRandomString,
  generateTestUser,
  generateTestAuth,
  generateTestOrder,
  generateJwtPayload,
  generateApiResponse,
  generateErrorResponse,
  wait,
  retry
} = TestHelpers;
