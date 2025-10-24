import { PrismaClient } from '@prisma/client';

// Global test setup
beforeAll(async () => {
  // Setup test database
  const prisma = new PrismaClient();
  
  // Clean up any existing test data
  await prisma.emailTracking.deleteMany();
  await prisma.emailLog.deleteMany();
  await prisma.emailQueue.deleteMany();
  await prisma.emailTemplate.deleteMany();
  await prisma.emailProvider.deleteMany();
  
  await prisma.$disconnect();
});

afterAll(async () => {
  // Cleanup after all tests
  const prisma = new PrismaClient();
  
  await prisma.emailTracking.deleteMany();
  await prisma.emailLog.deleteMany();
  await prisma.emailQueue.deleteMany();
  await prisma.emailTemplate.deleteMany();
  await prisma.emailProvider.deleteMany();
  
  await prisma.$disconnect();
});

// Mock console methods to reduce noise in tests
const originalConsole = { ...console };
beforeEach(() => {
  console.log = jest.fn();
  console.error = jest.fn();
  console.warn = jest.fn();
});

afterEach(() => {
  console.log = originalConsole.log;
  console.error = originalConsole.error;
  console.warn = originalConsole.warn;
});
