# User Service Implementation Plan

## Overview

Tạo User Service hoàn chỉnh với 3 databases (dev/pro/test), API endpoints, validation, error handling, và seed data với admin user mặc định.

## Database Setup

### Create 3 Neon Databases via MCP

Sử dụng thông tin từ `.env`:

- `NEON_PROJECT_NAME=microservice-simple`
- `NEON_PROJECT_ID=bold-moon-34785180`
- `NEON_BASE_DATABASE_URL`

Tạo databases:

- `user-service-dev`
- `user-service-pro`
- `user-service-test`

### Create Environment Files

Tạo 3 files `.env` với database URLs từ MCP:

**`.env.dev`:**

```env
NODE_ENV=development
PORT=6001
DATABASE_URL=postgresql://...../user-service-dev
LOG_LEVEL=debug
DEBUG=user-service:*
CORS_ORIGIN=http://localhost:3000
SERVICE_NAME=user-service
SERVICE_VERSION=1.0.0
```

**`.env.pro`:**

```env
NODE_ENV=production
PORT=6001
DATABASE_URL=postgresql://...../user-service-pro
LOG_LEVEL=warn
DEBUG=
CORS_ORIGIN=https://yourdomain.com
SERVICE_NAME=user-service
SERVICE_VERSION=1.0.0
```

**`.env.test`:**

```env
NODE_ENV=test
PORT=6001
DATABASE_URL=postgresql://...../user-service-test
LOG_LEVEL=error
DEBUG=
CORS_ORIGIN=http://localhost:3000
SERVICE_NAME=user-service
SERVICE_VERSION=1.0.0
```

## Project Structure

### Create Directory Structure

```
services/user-service/
├── .env.dev
├── .env.pro
├── .env.test
├── package.json
├── tsconfig.json
├── src/
│   ├── index.ts
│   ├── controllers/
│   │   └── userController.ts
│   ├── services/
│   │   └── userService.ts
│   ├── models/
│   │   └── userModel.ts
│   ├── middleware/
│   │   ├── errorHandler.ts
│   │   └── validation.ts
│   ├── routes/
│   │   └── userRoutes.ts
│   └── utils/
│       ├── helpers.ts
│       └── cache.ts
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── tests/
│   ├── unit/
│   │   └── userService.test.ts
│   └── integration/
│       └── userApi.test.ts
├── Dockerfile
└── README.md
```

## Database Schema

### Prisma Schema (`prisma/schema.prisma`)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id                String   @id @default(cuid())
  email             String   @unique
  name              String
  avatar            String?
  phone             String?
  role              UserRole @default(USER)
  isActive          Boolean  @default(true)
  isEmailVerified   Boolean  @default(false)
  emailVerifiedAt   DateTime?
  preferences       Json?
  metadata          Json?
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
  
  @@map("users")
}

enum UserRole {
  SUPER_ADMIN
  ADMIN
  USER
}
```

### Seed Data (`prisma/seed.ts`)

Tạo admin user mặc định:

```typescript
const adminUser = {
  email: 'huuthienit.2018@gmail.com',
  name: 'Super Admin',
  role: 'SUPER_ADMIN',
  isActive: true,
  isEmailVerified: true,
  emailVerifiedAt: new Date()
};
```

## Package Configuration

### `package.json`

Scripts theo chuẩn (IMMUTABLE):

```json
{
  "scripts": {
    "dev": "NODE_ENV=development node -r dotenv/config dist/index.js",
    "pro": "NODE_ENV=production node -r dotenv/config dist/index.js",
    "test": "NODE_ENV=test node -r dotenv/config dist/index.js",
    "build": "tsc",
    "start:dev": "npm run dev",
    "start:pro": "npm run pro",
    "start:test": "npm run test",
    "db:migrate:dev": "prisma migrate dev",
    "db:migrate:pro": "prisma migrate deploy",
    "db:migrate:test": "prisma migrate reset",
    "db:seed:dev": "prisma db seed",
    "db:seed:test": "prisma db seed",
    "health": "curl http://localhost:6001/health",
    "test:unit": "jest --testPathPattern=unit",
    "test:integration": "jest --testPathPattern=integration",
    "test:all": "npm run test:unit && npm run test:integration",
    "lint": "eslint src/**/*.ts",
    "lint:fix": "eslint src/**/*.ts --fix",
    "format": "prettier --write src/**/*.ts"
  }
}
```

Dependencies:

- express, @types/express
- prisma, @prisma/client
- typescript, ts-node
- dotenv
- cors, @types/cors
- helmet
- express-rate-limit
- zod (validation)
- jest, ts-jest, @types/jest
- supertest, @types/supertest

## API Implementation

### Routes (`src/routes/userRoutes.ts`)

```typescript
GET    /users           # Lấy danh sách users
GET    /users/:id       # Lấy thông tin user
POST   /users           # Tạo user mới
PUT    /users/:id       # Cập nhật user
DELETE /users/:id       # Xóa user (soft delete)
GET    /users/profile   # Lấy profile hiện tại
PUT    /users/profile   # Cập nhật profile
```

### Controller (`src/controllers/userController.ts`)

Implement các handlers:

- `getUsers()` - Pagination, filtering
- `getUserById()` - Validate ID, return user
- `createUser()` - Validate input, create user
- `updateUser()` - Validate permissions, update
- `deleteUser()` - Soft delete
- `getProfile()` - Get current user profile
- `updateProfile()` - Update current user

### Service (`src/services/userService.ts`)

Business logic:

- User CRUD operations
- Input validation
- Data transformation
- Cache management
- Error handling

### Validation (`src/middleware/validation.ts`)

Using Zod:

```typescript
const createUserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2).max(100),
  phone: z.string().optional(),
  role: z.enum(['USER', 'ADMIN', 'SUPER_ADMIN']).optional()
});
```

### Error Handler (`src/middleware/errorHandler.ts`)

Custom error classes:

- `ValidationError` (400)
- `NotFoundError` (404)
- `ConflictError` (409)
- `InternalServerError` (500)

Standardized error response format.

### Cache Utility (`src/utils/cache.ts`)

In-memory caching với TTL:

```typescript
const cache = new Map<string, any>();
const cacheWithTTL = (key, value, ttl = 300000);
const getFromCache = (key);
```

## Server Setup

### Main Entry (`src/index.ts`)

Standardized logging format:

```typescript
console.log(`🚀 ${SERVICE_NAME} starting...`);
console.log(`📍 Port: ${PORT}`);
console.log(`🌍 Environment: ${NODE_ENV}`);
console.log(`🗄️  Database: user-service-${NODE_ENV}`);
console.log(`✅ Health check: http://localhost:${PORT}/health`);
```

Health check endpoint:

```typescript
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'user-service',
    port: 6001,
    environment: NODE_ENV,
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});
```

## Testing

### Unit Tests (`tests/unit/userService.test.ts`)

Test business logic:

- User creation
- User update
- User deletion
- Validation
- Cache operations

### Integration Tests (`tests/integration/userApi.test.ts`)

Test API endpoints:

- GET /users
- POST /users
- PUT /users/:id
- DELETE /users/:id

Use test database, cleanup after each test.

## Documentation

### README.md

Include:

- Service description
- Setup instructions
- Environment variables
- API endpoints
- Database schema
- Testing instructions
- Deployment guide

## Implementation Steps

1. Create databases via MCP
2. Generate .env files with database URLs
3. Create directory structure
4. Initialize package.json with dependencies
5. Create Prisma schema
6. Run migrations
7. Create seed data with admin user
8. Implement models, services, controllers
9. Implement middleware (validation, error handling)
10. Implement routes
11. Implement main server
12. Write unit tests
13. Write integration tests
14. Create Dockerfile
15. Create README.md
16. Test all endpoints
17. Verify admin user creation

### To-dos

- [ ] Create 3 databases (dev/pro/test) via MCP and generate .env files
- [ ] Create directory structure and initialize package.json with dependencies
- [ ] Create Prisma schema, run migrations, and create seed data
- [ ] Implement models, services, controllers, and routes
- [ ] Implement validation, error handling, and cache utilities
- [ ] Implement main server with standardized logging and health check
- [ ] Write unit tests and integration tests
- [ ] Create Dockerfile and README.md