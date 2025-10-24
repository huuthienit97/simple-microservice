# Auth Service

Authentication and Role-Based Access Control (RBAC) service for microservice architecture.

## Overview

The Auth Service provides comprehensive authentication, authorization, and session management capabilities including:

- **JWT Authentication**: Access and refresh token management
- **RBAC System**: Full role-based access control with roles and permissions
- **Session Management**: Track and manage user sessions
- **Password Security**: Strong password validation and hashing
- **Rate Limiting**: Protection against brute force attacks
- **Security Features**: Account locking, IP blocking, and audit logging

## Features

### Authentication
- User login/logout with JWT tokens
- Token refresh mechanism
- Password reset flow
- Email verification
- Account locking after failed attempts

### RBAC (Role-Based Access Control)
- Dynamic role and permission management
- User-role assignments
- Role-permission mappings
- Permission checking for service-to-service communication

### Session Management
- Active session tracking
- Session revocation (single or all)
- Session metadata (IP, user agent)
- Automatic cleanup of expired sessions

### Security
- Rate limiting on sensitive endpoints
- Brute force protection
- IP-based blocking
- Security event logging
- Password strength validation

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - User logout
- `POST /api/auth/verify` - Verify token validity
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/me` - Update current user profile

### Password Management
- `POST /api/auth/change-password` - Change password (authenticated)
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password with token
- `POST /api/auth/verify-email` - Verify email with token
- `POST /api/auth/resend-verification` - Resend verification email
- `GET /api/auth/password-strength` - Check password strength
- `POST /api/auth/generate-password` - Generate random password

### Session Management
- `GET /api/auth/sessions` - List active sessions
- `DELETE /api/auth/sessions/:id` - Revoke specific session
- `DELETE /api/auth/sessions` - Revoke all sessions
- `GET /api/auth/sessions/stats` - Get session statistics
- `POST /api/auth/sessions/cleanup` - Clean up expired sessions

### RBAC Management
- `GET /api/rbac/roles` - List all roles
- `POST /api/rbac/roles` - Create role (SUPER_ADMIN only)
- `PUT /api/rbac/roles/:id` - Update role
- `DELETE /api/rbac/roles/:id` - Delete role
- `GET /api/rbac/permissions` - List all permissions
- `POST /api/rbac/permissions` - Create permission
- `GET /api/rbac/users/:id/roles` - Get user roles
- `POST /api/rbac/users/:id/roles` - Assign role to user
- `DELETE /api/rbac/users/:id/roles/:roleId` - Remove role
- `GET /api/rbac/roles/:id/permissions` - Get role permissions
- `POST /api/rbac/roles/:id/permissions` - Assign permission to role
- `DELETE /api/rbac/roles/:id/permissions/:permissionId` - Remove permission

## Environment Variables

### Development (.env.dev)
```env
NODE_ENV=development
PORT=6002
DATABASE_URL=postgresql://.../auth-service-dev
JWT_SECRET=your-jwt-secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
PASSWORD_SALT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_ATTEMPTS=5
LOCKOUT_DURATION_MS=1800000
CORS_ORIGIN=http://localhost:3000
SERVICE_NAME=auth-service
SERVICE_VERSION=1.0.0
USER_SERVICE_URL=http://localhost:6001
EMAIL_SERVICE_URL=http://localhost:6003
LOG_LEVEL=debug
DEBUG=auth-service:*
```

### Production (.env.pro)
```env
NODE_ENV=production
PORT=6002
DATABASE_URL=postgresql://.../auth-service-pro
JWT_SECRET=your-jwt-secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
PASSWORD_SALT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_ATTEMPTS=5
LOCKOUT_DURATION_MS=1800000
CORS_ORIGIN=https://yourdomain.com
SERVICE_NAME=auth-service
SERVICE_VERSION=1.0.0
USER_SERVICE_URL=http://localhost:6001
EMAIL_SERVICE_URL=http://localhost:6003
LOG_LEVEL=warn
DEBUG=
```

### Test (.env.test)
```env
NODE_ENV=test
PORT=6002
DATABASE_URL=postgresql://.../auth-service-test
JWT_SECRET=test-secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
PASSWORD_SALT_ROUNDS=10
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_ATTEMPTS=5
LOCKOUT_DURATION_MS=1800000
CORS_ORIGIN=http://localhost:3000
SERVICE_NAME=auth-service
SERVICE_VERSION=1.0.0
USER_SERVICE_URL=http://localhost:6001
EMAIL_SERVICE_URL=http://localhost:6003
LOG_LEVEL=error
DEBUG=
```

## Setup and Installation

### Prerequisites
- Node.js 18+
- PostgreSQL database
- npm or yarn

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment**
   ```bash
   # Copy environment file
   cp .env.dev .env
   
   # Update database URL and other settings
   ```

3. **Database setup**
   ```bash
   # Run migrations
   npm run db:migrate:dev
   
   # Seed database
   npm run db:seed:dev
   ```

4. **Build and start**
   ```bash
   # Build TypeScript
   npm run build
   
   # Start development server
   npm run dev
   ```

## Scripts

### Development
- `npm run dev` - Start development server
- `npm run build` - Build TypeScript
- `npm run start:dev` - Start development server

### Production
- `npm run pro` - Start production server
- `npm run start:pro` - Start production server

### Testing
- `npm run test` - Start test server
- `npm run start:test` - Start test server
- `npm run test:unit` - Run unit tests
- `npm run test:integration` - Run integration tests
- `npm run test:all` - Run all tests

### Database
- `npm run db:migrate:dev` - Run migrations (development)
- `npm run db:migrate:pro` - Deploy migrations (production)
- `npm run db:migrate:test` - Reset database (test)
- `npm run db:seed:dev` - Seed database (development)
- `npm run db:seed:test` - Seed database (test)

### Utilities
- `npm run health` - Check service health
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint issues
- `npm run format` - Format code with Prettier

## Database Schema

### Models
- **User**: Authentication data (email, password, login attempts, lock status)
- **Role**: RBAC roles (name, description, active status)
- **Permission**: RBAC permissions (name, resource, action, description)
- **RolePermission**: Many-to-many relationship between roles and permissions
- **UserRole**: Many-to-many relationship between users and roles
- **Session**: User sessions (token, expiry, metadata)
- **Token**: Various token types (access, refresh, reset, verification)

### Default Data
- **Admin User**: `huuthienit.2018@gmail.com` / `Thien@2025` (SUPER_ADMIN)
- **Sample User**: `user@example.com` / `password123` (USER)
- **Default Roles**: SUPER_ADMIN, ADMIN, USER
- **Default Permissions**: Service-specific permissions (user:read, auth:manage, etc.)

## Security Features

### Password Security
- bcrypt hashing with configurable salt rounds
- Password strength validation (8+ chars, uppercase, lowercase, number, special char)
- Password history tracking
- Common password detection

### Token Security
- Short-lived access tokens (15 minutes)
- Long-lived refresh tokens (7 days)
- Token blacklisting on logout
- Token rotation on refresh

### Rate Limiting
- Login: 5 attempts per 15 minutes per IP
- Password reset: 3 requests per hour per email
- Token refresh: 10 requests per hour per token
- General API: 100 requests per 15 minutes

### Brute Force Protection
- Account locking after 5 failed attempts
- 30-minute lockout duration
- Progressive delays on repeated failures
- IP-based blocking for suspicious activity

## Testing

### Unit Tests
- Service layer tests with mocked dependencies
- Model layer tests with mocked database
- Utility function tests
- Middleware tests

### Integration Tests
- API endpoint tests
- Authentication flow tests
- RBAC permission tests
- Session management tests

### Test Commands
```bash
# Run all tests
npm run test:all

# Run unit tests only
npm run test:unit

# Run integration tests only
npm run test:integration

# Run tests with coverage
npm run test:all -- --coverage
```

## Docker

### Build Image
```bash
docker build -t auth-service .
```

### Run Container
```bash
docker run -p 6002:6002 \
  -e DATABASE_URL=postgresql://.../auth-service-dev \
  -e JWT_SECRET=your-secret \
  auth-service
```

### Docker Compose
```yaml
version: '3.8'
services:
  auth-service:
    build: .
    ports:
      - "6002:6002"
    environment:
      - DATABASE_URL=postgresql://user:pass@db:5432/auth-service-dev
      - JWT_SECRET=your-secret
    depends_on:
      - db
```

## Health Check

The service provides a health check endpoint at `/health`:

```bash
curl http://localhost:6002/health
```

Response:
```json
{
  "status": "healthy",
  "service": "auth-service",
  "port": 6002,
  "environment": "development",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 123.456,
  "version": "1.0.0"
}
```

## Monitoring

### Logs
- Structured JSON logging
- Request/response logging
- Error logging with stack traces
- Security event logging

### Metrics
- Request count and duration
- Error rates
- Authentication success/failure rates
- Rate limit hits

### Health Checks
- Database connectivity
- Service dependencies
- Memory usage
- Response times

## Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Check DATABASE_URL environment variable
   - Verify database is running and accessible
   - Check network connectivity

2. **JWT Token Invalid**
   - Verify JWT_SECRET is set correctly
   - Check token expiration
   - Ensure token is not blacklisted

3. **Rate Limit Exceeded**
   - Wait for rate limit window to reset
   - Check rate limit configuration
   - Verify IP address is not blocked

4. **Permission Denied**
   - Check user roles and permissions
   - Verify RBAC configuration
   - Check token validity

### Debug Mode
Enable debug logging by setting:
```env
DEBUG=auth-service:*
LOG_LEVEL=debug
```

## Contributing

1. Follow the coding standards defined in `.cursor/rules/`
2. Write tests for new features
3. Update documentation
4. Run linting and formatting
5. Ensure all tests pass

## License

MIT License - see LICENSE file for details.
