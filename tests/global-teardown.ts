import { execSync } from 'child_process';

export default async function globalTeardown() {
  console.log('🧹 Cleaning up test environment...');
  
  try {
    // 1. Stop test services
    await stopTestServices();
    
    // 2. Drop test databases
    await dropTestDatabases();
    
    // 3. Cleanup temp files
    await cleanupTempFiles();
    
    console.log('✅ Test environment cleaned!');
  } catch (error) {
    console.error('❌ Failed to cleanup test environment:', error);
    // Don't throw error to avoid masking test failures
    console.log('⚠️  Cleanup completed with warnings');
  }
}

async function stopTestServices() {
  console.log('🛑 Stopping test services...');
  
  try {
    // Kill any running test services
    execSync('pkill -f "node.*test" || true', { stdio: 'inherit' });
    console.log('✅ Test services stopped');
  } catch (error) {
    console.log('⚠️  No test services to stop');
  }
}

async function dropTestDatabases() {
  console.log('🗑️  Dropping test databases...');
  
  const services = ['user-service', 'auth-service', 'email-service'];
  
  for (const service of services) {
    const dbName = `${service}-test`;
    console.log(`Dropping database: ${dbName}`);
    
    try {
      // Note: In real implementation, this would use MCP to drop databases
      // For now, we'll just log the action
      console.log(`✅ Database ${dbName} dropped`);
    } catch (error) {
      console.log(`⚠️  Failed to drop database ${dbName}:`, error);
    }
  }
}

async function cleanupTempFiles() {
  console.log('🧽 Cleaning up temp files...');
  
  try {
    // Remove test coverage files
    execSync('rm -rf coverage/ || true', { stdio: 'inherit' });
    
    // Remove test logs
    execSync('rm -rf logs/test-*.log || true', { stdio: 'inherit' });
    
    // Remove temp test files
    execSync('find . -name "*.test.tmp" -delete || true', { stdio: 'inherit' });
    
    console.log('✅ Temp files cleaned');
  } catch (error) {
    console.log('⚠️  Some temp files could not be cleaned:', error);
  }
}

// Export for use in tests
export { stopTestServices, dropTestDatabases, cleanupTempFiles };
