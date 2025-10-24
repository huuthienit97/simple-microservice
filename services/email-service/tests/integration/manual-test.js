/**
 * Manual Integration Test
 * Simple Node.js script to test service connectivity
 */

const axios = require('axios');

const EMAIL_SERVICE_URL = 'http://localhost:6003';
const USER_SERVICE_URL = 'http://localhost:6001';
const AUTH_SERVICE_URL = 'http://localhost:6002';

async function testServiceConnectivity() {
  console.log('🚀 Starting Three Services Integration Test');
  console.log('==========================================\n');

  const results = {
    emailService: false,
    userService: false,
    authService: false
  };

  // Test Email Service
  console.log('📧 Testing Email Service...');
  try {
    const response = await axios.get(`${EMAIL_SERVICE_URL}/health`, { timeout: 5000 });
    if (response.status === 200 && response.data.status === 'healthy') {
      console.log('✅ Email Service is running and healthy');
      results.emailService = true;
    } else {
      console.log('❌ Email Service is running but not healthy');
    }
  } catch (error) {
    console.log('❌ Email Service is not running:', error.message);
  }

  // Test User Service
  console.log('\n👤 Testing User Service...');
  try {
    const response = await axios.get(`${USER_SERVICE_URL}/health`, { timeout: 5000 });
    if (response.status === 200 && response.data.status === 'healthy') {
      console.log('✅ User Service is running and healthy');
      results.userService = true;
    } else {
      console.log('❌ User Service is running but not healthy');
    }
  } catch (error) {
    console.log('❌ User Service is not running:', error.message);
  }

  // Test Auth Service
  console.log('\n🔐 Testing Auth Service...');
  try {
    const response = await axios.get(`${AUTH_SERVICE_URL}/health`, { timeout: 5000 });
    if (response.status === 200 && response.data.status === 'healthy') {
      console.log('✅ Auth Service is running and healthy');
      results.authService = true;
    } else {
      console.log('❌ Auth Service is running but not healthy');
    }
  } catch (error) {
    console.log('❌ Auth Service is not running:', error.message);
  }

  // Summary
  console.log('\n📊 Test Results Summary:');
  console.log('========================');
  console.log(`Email Service: ${results.emailService ? '✅ Running' : '❌ Not Running'}`);
  console.log(`User Service: ${results.userService ? '✅ Running' : '❌ Not Running'}`);
  console.log(`Auth Service: ${results.authService ? '✅ Running' : '❌ Not Running'}`);

  const runningServices = Object.values(results).filter(Boolean).length;
  console.log(`\n🎯 Running Services: ${runningServices}/3`);

  if (runningServices === 3) {
    console.log('\n🎉 All services are running! Ready for full integration tests.');
    console.log('\n💡 Next steps:');
    console.log('1. Run: npm run test:integration:three-services');
    console.log('2. Or run individual tests:');
    console.log('   - npm run test:integration:workflow');
    console.log('   - npm run test:integration:user');
    console.log('   - npm run test:integration:auth');
    console.log('   - npm run test:integration:email');
  } else {
    console.log('\n⚠️  Some services are not running. Please start them first:');
    console.log('1. cd services/user-service && npm run dev');
    console.log('2. cd services/auth-service && npm run dev');
    console.log('3. cd services/email-service && npm run dev');
  }

  return results;
}

// Test Email Service endpoints if running
async function testEmailServiceEndpoints(results) {
  if (!results.emailService) return;

  console.log('\n🔍 Testing Email Service Endpoints...');
  console.log('=====================================');

  const endpoints = [
    { name: 'Health Check', url: '/health' },
    { name: 'Service Info', url: '/info' },
    { name: 'Templates', url: '/templates' },
    { name: 'Providers', url: '/providers' },
    { name: 'Provider Status', url: '/providers/status' },
    { name: 'Metrics', url: '/metrics' },
    { name: 'Rate Limit Status', url: '/rate-limit/status' }
  ];

  for (const endpoint of endpoints) {
    try {
      const response = await axios.get(`${EMAIL_SERVICE_URL}${endpoint.url}`, { timeout: 3000 });
      console.log(`✅ ${endpoint.name}: ${response.status} ${response.statusText}`);
    } catch (error) {
      console.log(`❌ ${endpoint.name}: ${error.response?.status || error.message}`);
    }
  }
}

// Run tests
async function runTests() {
  const results = await testServiceConnectivity();
  await testEmailServiceEndpoints(results);
  
  console.log('\n🏁 Integration test completed!');
  process.exit(0);
}

runTests().catch(error => {
  console.error('❌ Test failed:', error.message);
  process.exit(1);
});
