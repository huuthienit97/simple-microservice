# Auth Service Implementation Plan

## Overview

Tạo Auth Service hoàn chỉnh với RBAC đầy đủ, session management, JWT authentication, password management, email verification và password reset. Service chạy trên port 6002 với 3 databases (dev/pro/test).

## 1. Database Setup

### Create 3 Neon Databases via MCP

Sử dụng thông tin từ root `.env`:
- `NEON_PROJECT_NAME=microservice-simple`
- `NEON_PROJECT_ID=bold-moon-34785180`
- `NEON_BASE_DATABASE_URL`

Tạo databases:
- `auth-service-dev`
- `auth-service-pro`
- `auth-service-test`

### Create Environment Files

Tạo 3 files `.env.dev`, `.env.pro`, `.env.test` với database URLs từ MCP:

`.env.dev`:
```env
NODE_ENV=development
PORT=6002
DATABASE_URL=postgresql://.../auth-service-dev
JWT_SECRET=<from root .env>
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

Similar structure for `.env.pro` (production settings) and `.env.test` (test settings).

## 2. Prisma Schema

Create `prisma/schema.prisma` với:

### Models:
- **User**: id, email, passwordHash, isActive, lastLoginAt, loginAttempts, lockedUntil, createdAt, updatedAt
- **Role**: id, name, description, isActive, createdAt, updatedAt
- **Permission**: id, name, resource, action, description, isActive, createdAt, updatedAt
- **RolePermission**: id, roleId, permissionId, createdAt
- **UserRole**: id, userId, roleId, isActive, createdAt
- **Session**: id, userId, token, expiresAt, isActive, ipAddress, userAgent, createdAt
- **Token**: id, userId, token, type (ACCESS|REFRESH|RESET_PASSWORD|EMAIL_VERIFICATION), expiresAt, isActive, createdAt

### Seed Data:
- Default admin user: `huuthienit.2018@gmail.com` / `Thien@2025`
- Default roles: SUPER_ADMIN, ADMIN, USER
- Default permissions for each service (user:read, user:write, auth:manage, etc.)
- Role-permission assignments

## 3. Project Structure

```
services/auth-service/
├── src/
│   ├── controllers/
│   │   ├── authController.ts       # Login, logout, refresh
│   │   ├── rbacController.ts       # RBAC management
│   │   ├── passwordController.ts   # Password operations
│   │   └── sessionController.ts    # Session management
│   ├── services/
│   │   ├── authService.ts          # Authentication logic
│   │   ├── rbacService.ts          # RBAC logic
│   │   ├── tokenService.ts         # JWT operations
│   │   ├── passwordService.ts      # Password hashing/verification
│   │   ├── sessionService.ts       # Session management
│   │   └── securityService.ts      # Rate limiting, brute force
│   ├── models/
│   │   ├── authModel.ts            # Auth database operations
│   │   └── rbacModel.ts            # RBAC database operations
│   ├── middleware/
│   │   ├── authMiddleware.ts       # JWT validation
│   │   ├── rbacMiddleware.ts       # Permission checking
│   │   ├── rateLimitMiddleware.ts  # Rate limiting
│   │   └── validation.ts           # Input validation
│   ├── routes/
│   │   ├── authRoutes.ts           # Auth endpoints
│   │   ├── rbacRoutes.ts           # RBAC endpoints
│   │   ├── passwordRoutes.ts       # Password endpoints
│   │   └── sessionRoutes.ts        # Session endpoints
│   ├── utils/
│   │   ├── cache.ts                # Token blacklist cache
│   │   └── httpClient.ts           # Service communication
│   └── index.ts                     # Entry point
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── tests/
│   ├── unit/
│   └── integration/
├── .env.dev
├── .env.pro
├── .env.test
├── package.json
├── tsconfig.json
├── jest.config.js
├── Dockerfile
└── README.md
```

## 4. Core Implementation

### AuthService
- `login(email, password)`: Authenticate user, return JWT tokens
- `logout(token)`: Blacklist token, invalidate session
- `refresh(refreshToken)`: Generate new access token
- `verifyToken(token)`: Validate JWT token
- `checkPermission(userId, permission)`: Check user permission

### RBACService
- `getUserRoles(userId)`: Get user's roles
- `getUserPermissions(userId)`: Get all user permissions
- `hasPermission(userId, permission)`: Check specific permission
- `hasRole(userId, role)`: Check user role
- `assignRole(userId, roleId)`: Assign role to user
- `removeRole(userId, roleId)`: Remove role from user

### TokenService
- `generateAccessToken(userId, payload)`: Generate JWT access token
- `generateRefreshToken(userId)`: Generate refresh token
- `verifyAccessToken(token)`: Verify access token
- `verifyRefreshToken(token)`: Verify refresh token
- `blacklistToken(token)`: Add token to blacklist
- `isTokenBlacklisted(token)`: Check if token blacklisted

### PasswordService
- `hashPassword(password)`: Hash password with bcrypt
- `verifyPassword(password, hash)`: Verify password
- `generateResetToken(userId)`: Generate password reset token
- `verifyResetToken(token)`: Verify reset token

### SessionService
- `createSession(userId, token, metadata)`: Create new session
- `getActiveSessions(userId)`: Get user's active sessions
- `revokeSession(sessionId)`: Revoke specific session
- `revokeAllSessions(userId)`: Revoke all user sessions

### SecurityService
- `checkRateLimit(identifier)`: Check rate limit
- `incrementLoginAttempts(userId)`: Track failed logins
- `resetLoginAttempts(userId)`: Reset after successful login
- `lockAccount(userId)`: Lock account after max attempts
- `unlockAccount(userId)`: Unlock account

## 5. API Endpoints

### Authentication
- `POST /api/auth/login` - Login with email/password
- `POST /api/auth/logout` - Logout (blacklist token)
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/verify` - Verify token validity
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/me` - Update current user profile

### Password Management
- `POST /api/auth/change-password` - Change password (authenticated)
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password with token
- `POST /api/auth/verify-email` - Verify email with token
- `POST /api/auth/resend-verification` - Resend verification email

### Session Management
- `GET /api/auth/sessions` - List active sessions
- `DELETE /api/auth/sessions/:id` - Revoke specific session
- `DELETE /api/auth/sessions` - Revoke all sessions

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

### Permission Check (for service-to-service)
- `POST /api/auth/check-permission` - Check if user has permission

## 6. Security Features

### Password Security
- bcrypt hashing with 12 salt rounds
- Password strength validation (min 8 chars, uppercase, lowercase, number, special char)
- Password history tracking (prevent reuse of last 5 passwords)

### Token Security
- Short-lived access tokens (15 minutes)
- Long-lived refresh tokens (7 days)
- Token blacklisting on logout
- Token rotation on refresh

### Rate Limiting
- Login: 5 attempts per 15 minutes per IP
- Password reset: 3 requests per hour per email
- Token refresh: 10 requests per hour per token

### Brute Force Protection
- Lock account after 5 failed login attempts
- 30-minute lockout duration
- Progressive delays on repeated failures
- IP-based blocking for suspicious activity

## 7. Testing

### Unit Tests
- AuthService: login, logout, token operations
- RBACService: permission checks, role assignments
- PasswordService: hashing, verification
- TokenService: JWT operations, blacklisting
- SessionService: session management
- SecurityService: rate limiting, account locking

### Integration Tests
- Login flow with correct/incorrect credentials
- Token refresh and expiration
- Password reset flow
- Email verification flow
- Session management
- RBAC permission checks
- Rate limiting scenarios
- Account lockout scenarios

## 8. Documentation

### README.md
- Service description
- Setup instructions
- API documentation
- Environment variables
- Security features
- Testing instructions

### Dockerfile
- Multi-stage build
- Non-root user
- Health checks
- Production-ready

## Implementation Todos

Tasks will be completed in order:
1. Setup databases and environment files
2. Create project structure and dependencies
3. Implement Prisma schema and seed data
4. Implement core services (Auth, RBAC, Token, Password, Session, Security)
5. Implement models (AuthModel, RBACModel)
6. Implement controllers for all endpoints
7. Implement middleware (auth, RBAC, rate limiting, validation)
8. Implement routes and main server
9. Write unit tests for all services
10. Write integration tests for API flows
11. Create Dockerfile and README
12. Test complete auth flows

### To-dos

- [ ] Create 3 databases (dev/pro/test) via MCP and generate .env files
- [ ] Create directory structure, package.json with dependencies, and tsconfig.json
- [ ] Create Prisma schema with all models, run migrations, create seed data with default admin and RBAC
- [ ] Implement core services: AuthService, RBACService, TokenService, PasswordService, SessionService, SecurityService
- [ ] Implement AuthModel and RBACModel for database operations
- [ ] Implement controllers: AuthController, RBACController, PasswordController, SessionController
- [ ] Implement middleware: authMiddleware, rbacMiddleware, rateLimitMiddleware, validation, errorHandler
- [ ] Implement routes: authRoutes, rbacRoutes, passwordRoutes, sessionRoutes
- [ ] Implement main server with standardized logging, health check, and error handling
- [ ] Write unit tests for all services and components
- [ ] Write integration tests for complete auth flows
- [ ] Create Dockerfile and comprehensive README.md
