import { jest } from '@jest/globals';

// Mock utilities for testing
export class TestMocks {
  
  // Mock Prisma client
  static createPrismaMock() {
    return {
      user: {
        create: jest.fn(),
        findUnique: jest.fn(),
        findMany: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        deleteMany: jest.fn(),
      },
      auth: {
        create: jest.fn(),
        findUnique: jest.fn(),
        findMany: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        deleteMany: jest.fn(),
      },
      order: {
        create: jest.fn(),
        findUnique: jest.fn(),
        findMany: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        deleteMany: jest.fn(),
      },
      $connect: jest.fn(),
      $disconnect: jest.fn(),
      $queryRaw: jest.fn(),
    };
  }
  
  // Mock JWT functions
  static createJwtMock() {
    return {
      sign: jest.fn().mockReturnValue('mock-jwt-token'),
      verify: jest.fn().mockReturnValue({ userId: 'test-user-id' }),
      decode: jest.fn().mockReturnValue({ userId: 'test-user-id' }),
    };
  }
  
  // Mock email service
  static createEmailMock() {
    return {
      sendEmail: jest.fn().mockResolvedValue({ success: true }),
      sendVerificationEmail: jest.fn().mockResolvedValue({ success: true }),
      sendPasswordResetEmail: jest.fn().mockResolvedValue({ success: true }),
    };
  }
  
  // Mock HTTP requests
  static createHttpMock() {
    return {
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
      patch: jest.fn(),
    };
  }
  
  // Mock Express request
  static createRequestMock(data: any = {}) {
    return {
      body: data.body || {},
      params: data.params || {},
      query: data.query || {},
      headers: data.headers || {},
      user: data.user || null,
      ...data
    };
  }
  
  // Mock Express response
  static createResponseMock() {
    const res: any = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      send: jest.fn().mockReturnThis(),
      cookie: jest.fn().mockReturnThis(),
      clearCookie: jest.fn().mockReturnThis(),
      redirect: jest.fn().mockReturnThis(),
    };
    
    return res;
  }
  
  // Mock Express next function
  static createNextMock() {
    return jest.fn();
  }
  
  // Mock console methods
  static mockConsole() {
    const originalConsole = { ...console };
    
    global.console = {
      ...console,
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      info: jest.fn(),
      debug: jest.fn(),
    };
    
    return originalConsole;
  }
  
  // Restore console
  static restoreConsole(originalConsole: any) {
    global.console = originalConsole;
  }
  
  // Mock environment variables
  static mockEnv(envVars: Record<string, string>) {
    const originalEnv = { ...process.env };
    
    Object.assign(process.env, envVars);
    
    return originalEnv;
  }
  
  // Restore environment variables
  static restoreEnv(originalEnv: any) {
    process.env = originalEnv;
  }
  
  // Mock timers
  static mockTimers() {
    jest.useFakeTimers();
  }
  
  // Restore timers
  static restoreTimers() {
    jest.useRealTimers();
  }
  
  // Mock Date
  static mockDate(date: Date) {
    const originalDate = Date;
    global.Date = jest.fn(() => date) as any;
    global.Date.now = jest.fn(() => date.getTime());
    
    return originalDate;
  }
  
  // Restore Date
  static restoreDate(originalDate: any) {
    global.Date = originalDate;
  }
}

// Export commonly used mocks
export const mockPrisma = TestMocks.createPrismaMock();
export const mockJwt = TestMocks.createJwtMock();
export const mockEmail = TestMocks.createEmailMock();
export const mockHttp = TestMocks.createHttpMock();
