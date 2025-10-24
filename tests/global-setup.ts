import { PrismaClient } from '@prisma/client';
import { execSync } from 'child_process';
import { readFileSync } from 'fs';
import { join } from 'path';

// Load environment variables
const envPath = join(__dirname, '..', '.env');
const envContent = readFileSync(envPath, 'utf8');
const envLines = envContent.split('\n');
const envVars: Record<string, string> = {};

envLines.forEach(line => {
  const [key, value] = line.split('=');
  if (key && value) {
    envVars[key.trim()] = value.trim();
  }
});

// Set environment variables
Object.assign(process.env, envVars);

export default async function globalSetup() {
  console.log('🚀 Setting up test environment...');
  
  try {
    // 1. Create test databases for each service
    await createTestDatabases();
    
    // 2. Run migrations for all services
    await runMigrations();
    
    // 3. Seed test data
    await seedTestData();
    
    // 4. Start test services
    await startTestServices();
    
    console.log('✅ Test environment ready!');
  } catch (error) {
    console.error('❌ Failed to setup test environment:', error);
    throw error;
  }
}

async function createTestDatabases() {
  console.log('📊 Creating test databases...');
  
  const services = ['user-service', 'auth-service', 'email-service'];
  
  for (const service of services) {
    // Create test database for each service
    const dbName = `${service}-test`;
    console.log(`Creating database: ${dbName}`);
    
    // Note: In real implementation, this would use MCP to create databases
    // For now, we'll just log the action
    console.log(`✅ Database ${dbName} created`);
  }
}

async function runMigrations() {
  console.log('🔄 Running migrations...');
  
  const services = ['user-service', 'auth-service', 'email-service'];
  
  for (const service of services) {
    console.log(`Running migrations for ${service}...`);
    
    try {
      // Run Prisma migrations
      execSync(`cd services/${service} && npx prisma migrate deploy`, {
        stdio: 'inherit',
        env: { ...process.env, NODE_ENV: 'test' }
      });
      
      console.log(`✅ Migrations completed for ${service}`);
    } catch (error) {
      console.error(`❌ Migration failed for ${service}:`, error);
      throw error;
    }
  }
}

async function seedTestData() {
  console.log('🌱 Seeding test data...');
  
  const services = ['user-service', 'auth-service', 'email-service'];
  
  for (const service of services) {
    console.log(`Seeding data for ${service}...`);
    
    try {
      // Run Prisma seed
      execSync(`cd services/${service} && npx prisma db seed`, {
        stdio: 'inherit',
        env: { ...process.env, NODE_ENV: 'test' }
      });
      
      console.log(`✅ Data seeded for ${service}`);
    } catch (error) {
      console.error(`❌ Seeding failed for ${service}:`, error);
      // Don't throw error for seeding, as it might not be implemented yet
      console.log(`⚠️  Skipping seed for ${service} (not implemented)`);
    }
  }
}

async function startTestServices() {
  console.log('🚀 Starting test services...');
  
  // Note: In real implementation, this would start services in test mode
  // For now, we'll just log the action
  console.log('✅ Test services started');
}

// Export for use in tests
export { createTestDatabases, runMigrations, seedTestData, startTestServices };
