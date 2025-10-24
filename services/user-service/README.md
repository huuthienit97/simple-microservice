# User Service

A microservice for managing user data, profiles, and authentication in the microservice architecture.

## Overview

The User Service handles:
- User CRUD operations
- User profile management
- User data validation
- In-memory caching for performance
- Role-based access control (RBAC)

## Features

- **User Management**: Create, read, update, delete users
- **Profile Management**: User profile operations
- **Data Validation**: Input validation using Zod schemas
- **Caching**: In-memory caching with TTL support
- **Error Handling**: Comprehensive error handling and logging
- **Database**: PostgreSQL with Prisma ORM
- **Testing**: Unit and integration tests with Jest

## API Endpoints

### Users
- `GET /api/users` - Get all users with pagination
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Profile
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile

### Search
- `GET /api/users/search` - Search users

### Health
- `GET /health` - Health check endpoint

## Environment Variables

### Development (.env.dev)
```env
NODE_ENV=development
PORT=6001
DATABASE_URL=postgresql://.../user-service-dev
LOG_LEVEL=debug
DEBUG=service:*
CORS_ORIGIN=http://localhost:3000
SERVICE_NAME=user-service
SERVICE_VERSION=1.0.0
```

### Production (.env.pro)
```env
NODE_ENV=production
PORT=6001
DATABASE_URL=postgresql://.../user-service-pro
LOG_LEVEL=warn
DEBUG=
CORS_ORIGIN=https://yourdomain.com
SERVICE_NAME=user-service
SERVICE_VERSION=1.0.0
```

### Test (.env.test)
```env
NODE_ENV=test
PORT=6001
DATABASE_URL=postgresql://.../user-service-test
LOG_LEVEL=error
DEBUG=
CORS_ORIGIN=http://localhost:3000
SERVICE_NAME=user-service
SERVICE_VERSION=1.0.0
```

## Database Schema

### User Model
```typescript
{
  id: string
  email: string
  name: string
  avatar?: string
  phone?: string
  role: UserRole
  isActive: boolean
  isEmailVerified: boolean
  emailVerifiedAt?: Date
  preferences: any
  metadata: any
  createdAt: Date
  updatedAt: Date
}
```

### User Roles
- `USER`: Regular user
- `ADMIN`: Administrator
- `SUPER_ADMIN`: Super administrator

## Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up environment**:
   ```bash
   # Copy environment files (already created)
   # .env.dev, .env.pro, .env.test
   ```

3. **Database setup**:
   ```bash
   # Run migrations
   npm run db:migrate:dev
   
   # Seed database
   npm run db:seed:dev
   ```

## Development

### Start Development Server
```bash
npm run dev
```

### Build Application
```bash
npm run build
```

### Run Tests
```bash
# Unit tests
npm run test:unit

# Integration tests
npm run test:integration

# All tests
npm run test:all
```

### Database Operations
```bash
# Development
npm run db:migrate:dev
npm run db:seed:dev

# Production
npm run db:migrate:pro

# Test (reset database)
npm run db:migrate:test
npm run db:seed:test
```

## Production

### Start Production Server
```bash
npm run pro
```

### Health Check
```bash
curl http://localhost:6001/health
```

### Docker
```bash
# Build image
docker build -t user-service .

# Run container
docker run -p 6001:6001 --env-file .env.pro user-service
```

## API Examples

### Create User
```bash
curl -X POST http://localhost:6001/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "name": "John Doe",
    "role": "USER"
  }'
```

### Get Users
```bash
curl http://localhost:6001/api/users?page=1&limit=10
```

### Update User
```bash
curl -X PUT http://localhost:6001/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Name"
  }'
```

### Search Users
```bash
curl "http://localhost:6001/api/users/search?q=john&role=USER"
```

## Architecture

### Project Structure
```
services/user-service/
├── src/
│   ├── controllers/     # Request handlers
│   ├── services/        # Business logic
│   ├── models/          # Data models
│   ├── middleware/      # Custom middleware
│   ├── routes/          # API routes
│   ├── utils/           # Utility functions
│   └── index.ts         # Entry point
├── prisma/
│   ├── schema.prisma    # Database schema
│   └── migrations/      # Database migrations
├── tests/
│   ├── unit/            # Unit tests
│   └── integration/     # Integration tests
├── .env.dev             # Development environment
├── .env.pro             # Production environment
├── .env.test            # Test environment
├── package.json
├── tsconfig.json
├── jest.config.js
├── Dockerfile
└── README.md
```

### Service Communication
- Direct HTTP REST API calls
- No API Gateway
- Service discovery via environment variables
- Error handling and retry logic

### Caching Strategy
- In-memory caching (no Redis)
- TTL-based expiration
- Cache invalidation on updates
- Performance monitoring

## Monitoring

### Health Check
- Endpoint: `GET /health`
- Returns service status, uptime, database connection
- Used for load balancer health checks

### Logging
- Structured JSON logging
- Different log levels per environment
- Request/response logging
- Error tracking

### Metrics
- Service uptime
- Database connection status
- Cache statistics
- API response times

## Security

### Input Validation
- Zod schema validation
- Sanitization of user inputs
- Type safety with TypeScript

### Authentication
- JWT token validation (handled by Auth Service)
- Role-based access control
- Secure password handling

### CORS
- Configurable origins
- Environment-specific settings

## Error Handling

### Custom Error Classes
- `ValidationError`: Input validation errors
- `NotFoundError`: Resource not found
- `ConflictError`: Resource conflicts
- `InternalError`: Server errors

### Error Responses
```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE",
  "timestamp": "2025-01-01T00:00:00.000Z"
}
```

## Testing

### Test Structure
- **Unit Tests**: Test individual functions and classes
- **Integration Tests**: Test API endpoints and database operations
- **Test Database**: Separate test database that resets after each test

### Test Commands
```bash
# Run specific test types
npm run test:unit
npm run test:integration

# Run with coverage
npm run test:all -- --coverage

# Run specific test file
npm run test:unit -- --testNamePattern="UserModel"
```

### Test Coverage
- Minimum 80% coverage required
- Branches, functions, lines, statements
- Excludes test files and configuration

## Troubleshooting

### Common Issues

1. **Database Connection Error**:
   - Check DATABASE_URL in environment file
   - Verify database is running
   - Check network connectivity

2. **Port Already in Use**:
   - Change PORT in environment file
   - Kill existing process: `lsof -ti:6001 | xargs kill`

3. **Build Errors**:
   - Run `npm run build` to check TypeScript errors
   - Check all imports and exports
   - Verify tsconfig.json settings

4. **Test Failures**:
   - Check test database connection
   - Verify mock setups
   - Run tests individually to isolate issues

### Debug Mode
```bash
# Enable debug logging
DEBUG=service:* npm run dev

# Check service logs
npm run dev 2>&1 | grep "user-service"
```

## Contributing

1. Follow TypeScript strict mode
2. Write tests for new features
3. Update documentation
4. Follow coding standards
5. Test in all environments

## License

This project is part of the microservice architecture and follows the project's licensing terms.
