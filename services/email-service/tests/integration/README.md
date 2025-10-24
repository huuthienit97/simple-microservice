# Integration Tests for Three Services

This directory contains comprehensive integration tests for the three microservices: User Service, Auth Service, and Email Service.

## 🎯 Test Coverage

### 1. **Three Services Workflow Test** (`three-services-workflow.test.ts`)
- Complete user registration flow
- Password reset flow  
- User login flow
- Email service features
- Service health checks
- Error handling
- Rate limiting
- Email tracking

### 2. **Individual Service Tests**

#### **User Service** (`user-service.test.ts`)
- User registration
- User authentication
- Profile management
- User management
- Service health

#### **Auth Service** (`auth-service.test.ts`)
- User authentication
- Password management
- Email verification
- Token management
- Rate limiting
- Service integration

#### **Email Service** (`email-service.test.ts`)
- Email sending
- Queue management
- Email templates
- Email providers
- Email tracking
- Rate limiting
- Service health

### 3. **Simple API Tests** (`simple-api.test.ts`)
- Basic API endpoint testing
- Service health checks
- Error handling
- No database dependencies

### 4. **Standalone Tests** (`standalone.test.ts`)
- Service connectivity
- API endpoint testing
- Error handling
- Service integration summary

### 5. **Manual Tests** (`manual-test.js`)
- Service connectivity check
- Endpoint testing
- No Jest dependencies
- Simple Node.js script

## 🚀 Running Tests

### Prerequisites
1. **Start all services:**
   ```bash
   # Terminal 1 - User Service
   cd services/user-service
   npm run dev

   # Terminal 2 - Auth Service  
   cd services/auth-service
   npm run dev

   # Terminal 3 - Email Service
   cd services/email-service
   npm run dev
   ```

2. **Ensure databases are set up:**
   ```bash
   # In each service directory
   npm run db:migrate:dev
   npm run db:seed:dev
   ```

### Test Commands

#### **Individual Tests**
```bash
# Test specific service
npm run test:integration:user
npm run test:integration:auth  
npm run test:integration:email

# Test workflow
npm run test:integration:workflow

# Test simple API
npm run test:integration:simple

# Test standalone
npm run test:integration:standalone

# Manual connectivity test
npm run test:integration:manual
```

#### **Full Integration Test**
```bash
# Run all three services integration test
npm run test:integration:three-services
```

#### **All Tests**
```bash
# Run all tests (unit + integration)
npm run test:all
```

## 📋 Test Scenarios

### **Complete User Registration Flow**
1. ✅ Create new user in User Service
2. ✅ Auth Service triggers email verification
3. ✅ Email Service processes verification email
4. ✅ Check email was sent successfully

### **Password Reset Flow**
1. ✅ Request password reset in Auth Service
2. ✅ Password reset email queued in Email Service
3. ✅ Process password reset email
4. ✅ Verify email delivery

### **User Login Flow**
1. ✅ Login with valid credentials
2. ✅ Get user profile with token
3. ✅ Verify JWT token validity

### **Email Service Features**
1. ✅ Send simple email
2. ✅ Send email with template
3. ✅ Send email with attachments
4. ✅ Get email templates
5. ✅ Get provider status
6. ✅ Track email opens/clicks
7. ✅ Get analytics

### **Service Health & Monitoring**
1. ✅ Health check endpoints
2. ✅ Service metrics
3. ✅ Error handling
4. ✅ Rate limiting

## 🔧 Test Configuration

### Environment Variables
```bash
# Service URLs
USER_SERVICE_URL=http://localhost:6001
AUTH_SERVICE_URL=http://localhost:6002
EMAIL_SERVICE_URL=http://localhost:6003

# Database URLs (automatically loaded from .env files)
DATABASE_URL=postgresql://...
```

### Test Data
- Test users: `test@example.com`, `integration-test@example.com`
- Test emails: `test@example.com`
- Test templates: `welcome-template`, `test-template`

## 📊 Expected Results

### **Successful Test Run**
```
✅ Three Services Workflow: PASSED
✅ User Service Integration: PASSED  
✅ Auth Service Integration: PASSED
✅ Email Service Integration: PASSED

🎯 All integration tests passed! (4/4)
```

### **Service Status**
```
📊 Service Status Summary:
========================
Email Service: ✅ Running
User Service: ✅ Running  
Auth Service: ✅ Running

🎯 Running Services: 3/3
🎉 All services are running! Ready for full integration tests.
```

## 🐛 Troubleshooting

### **Common Issues**

1. **Services not running:**
   ```
   ❌ Email Service is not running: Error
   ```
   **Solution:** Start the service with `npm run dev`

2. **Database connection errors:**
   ```
   PrismaClientInitializationError: Environment variable not found: DATABASE_URL
   ```
   **Solution:** Ensure `.env.dev` files are properly configured

3. **Port conflicts:**
   ```
   Error: listen EADDRINUSE: address already in use :::6003
   ```
   **Solution:** Kill existing processes or use different ports

4. **Test timeouts:**
   ```
   Timeout of 5000ms exceeded
   ```
   **Solution:** Increase timeout or check service responsiveness

### **Debug Commands**
```bash
# Check service health
curl http://localhost:6001/health
curl http://localhost:6002/health  
curl http://localhost:6003/health

# Check service info
curl http://localhost:6003/info

# Check email queue
curl http://localhost:6003/queue

# Check providers
curl http://localhost:6003/providers
```

## 📈 Performance Testing

### **Rate Limiting Tests**
- Email rate limiting (20 emails in quick succession)
- Login rate limiting (10 failed attempts)
- Password reset rate limiting (5 requests)

### **Load Testing**
- Multiple concurrent requests
- Database connection pooling
- Memory usage monitoring

## 🔒 Security Testing

### **Authentication Tests**
- Invalid credentials
- Expired tokens
- Unauthorized access
- JWT token validation

### **Input Validation**
- Invalid email formats
- Missing required fields
- SQL injection attempts
- XSS prevention

## 📝 Test Reports

### **Coverage Report**
```bash
npm run test:all -- --coverage
```

### **Detailed Logs**
```bash
npm run test:integration:three-services -- --verbose
```

## 🎯 Next Steps

1. **Run manual connectivity test:**
   ```bash
   npm run test:integration:manual
   ```

2. **Start all services and run full test:**
   ```bash
   npm run test:integration:three-services
   ```

3. **Monitor test results and fix any issues**

4. **Run performance and security tests**

---

**Happy Testing! 🚀**
