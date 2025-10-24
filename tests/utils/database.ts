import { PrismaClient } from '@prisma/client';

// Database utilities for testing
export class TestDatabase {
  private prisma: PrismaClient;
  
  constructor(databaseUrl: string) {
    this.prisma = new PrismaClient({
      datasources: {
        db: {
          url: databaseUrl
        }
      }
    });
  }
  
  // Connect to database
  async connect() {
    await this.prisma.$connect();
  }
  
  // Disconnect from database
  async disconnect() {
    await this.prisma.$disconnect();
  }
  
  // Get Prisma client
  getClient() {
    return this.prisma;
  }
  
  // Clean all test data
  async cleanAll() {
    try {
      // Clean in reverse order of dependencies
      await this.prisma.order.deleteMany({
        where: {
          OR: [
            { email: { contains: 'test' } },
            { email: { contains: '@test.com' } }
          ]
        }
      });
      
      await this.prisma.user.deleteMany({
        where: {
          OR: [
            { email: { contains: 'test' } },
            { email: { contains: '@test.com' } }
          ]
        }
      });
      
      await this.prisma.auth.deleteMany({
        where: {
          OR: [
            { email: { contains: 'test' } },
            { email: { contains: '@test.com' } }
          ]
        }
      });
      
    } catch (error) {
      console.log('⚠️  Failed to clean test data:', error);
    }
  }
  
  // Create test user
  async createTestUser(data: any = {}) {
    const defaultData = {
      email: `test-${Date.now()}@test.com`,
      name: 'Test User',
      role: 'user',
      isActive: true,
      ...data
    };
    
    return await this.prisma.user.create({
      data: defaultData
    });
  }
  
  // Create test auth record
  async createTestAuth(data: any = {}) {
    const defaultData = {
      email: `test-${Date.now()}@test.com`,
      passwordHash: 'hashed-password',
      isVerified: false,
      ...data
    };
    
    return await this.prisma.auth.create({
      data: defaultData
    });
  }
  
  // Create test order
  async createTestOrder(data: any = {}) {
    const defaultData = {
      email: `test-${Date.now()}@test.com`,
      total: 100.00,
      status: 'pending',
      ...data
    };
    
    return await this.prisma.order.create({
      data: defaultData
    });
  }
  
  // Find test data by email
  async findTestDataByEmail(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email }
    });
    
    const auth = await this.prisma.auth.findUnique({
      where: { email }
    });
    
    const orders = await this.prisma.order.findMany({
      where: { email }
    });
    
    return { user, auth, orders };
  }
  
  // Check if database is connected
  async isConnected() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }
}

// Export singleton instance
export const testDb = new TestDatabase(
  process.env.DATABASE_URL || 'postgresql://test:test@localhost:5432/test'
);
