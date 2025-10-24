# Email Service Implementation Plan

## Overview

Tạo Email Service hoàn chỉnh với multi-provider architecture (Gmail ban đầu), Handlebars template engine, database-based email queue (không dùng Redis trực tiếp), email tracking và comprehensive logging. Service chạy trên port 6003 với 3 databases (dev/pro/test).

## 1. Database Setup

### Create 3 Neon Databases via MCP

Sử dụng thông tin từ root `.env`:
- `NEON_PROJECT_NAME=microservice-simple`
- `NEON_PROJECT_ID=bold-moon-34785180`
- `NEON_BASE_DATABASE_URL`

Tạo databases:
- `email-service-dev`
- `email-service-pro`
- `email-service-test`

### Create Environment Files

Tạo 3 files `.env.dev`, `.env.pro`, `.env.test` với database URLs từ MCP:

`.env.dev`:
```env
NODE_ENV=development
PORT=6003
DATABASE_URL=postgresql://.../email-service-dev

# Active Provider Configuration
ACTIVE_EMAIL_PROVIDER=gmail

# Gmail Provider Configuration
GMAIL_USER=your-email@gmail.com
GMAIL_APP_PASSWORD=your-app-password
GMAIL_FROM_NAME=Microservice App

# SendGrid Provider Configuration (backup)
SENDGRID_API_KEY=your-sendgrid-key
SENDGRID_FROM_EMAIL=noreply@yourdomain.com
SENDGRID_FROM_NAME=Microservice App

# AWS SES Provider Configuration (backup)
AWS_SES_ACCESS_KEY=your-access-key
AWS_SES_SECRET_KEY=your-secret-key
AWS_SES_REGION=us-east-1
AWS_SES_FROM_EMAIL=noreply@yourdomain.com

# SMTP Provider Configuration (backup)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-smtp-user
SMTP_PASSWORD=your-smtp-password
SMTP_FROM_EMAIL=noreply@yourdomain.com

# Queue Configuration
QUEUE_PROCESS_INTERVAL=5000
QUEUE_MAX_RETRIES=3
QUEUE_RETRY_DELAY=60000
QUEUE_BATCH_SIZE=10

# Rate Limiting
EMAIL_RATE_LIMIT_PER_HOUR=100
EMAIL_RATE_LIMIT_PER_DAY=1000

# Service Configuration
CORS_ORIGIN=http://localhost:3000
SERVICE_NAME=email-service
SERVICE_VERSION=1.0.0
LOG_LEVEL=debug
DEBUG=email-service:*

# Service URLs
AUTH_SERVICE_URL=http://localhost:6002
USER_SERVICE_URL=http://localhost:6001
```

Similar structure for `.env.pro` (production settings) and `.env.test` (test settings).

## 2. Prisma Schema

Create `prisma/schema.prisma` với:

### Models:

**EmailProvider**
- id: String (cuid)
- name: String (unique) - "gmail", "sendgrid", "ses", "smtp"
- type: EmailProviderType enum
- config: Json - encrypted configuration
- isActive: Boolean
- priority: Int - for fallback order
- maxEmailsPerHour: Int
- maxEmailsPerDay: Int
- createdAt: DateTime
- updatedAt: DateTime

**EmailTemplate**
- id: String (cuid)
- name: String (unique) - "verification", "password-reset", "welcome"
- subject: String
- htmlTemplate: String - Handlebars template
- textTemplate: String - plain text version
- variables: Json - required variables
- category: String - "transactional", "marketing"
- isActive: Boolean
- createdAt: DateTime
- updatedAt: DateTime

**EmailQueue**
- id: String (cuid)
- toEmail: String
- toName: String
- fromEmail: String
- fromName: String
- subject: String
- htmlContent: String
- textContent: String
- templateId: String (optional)
- templateData: Json (optional)
- providerName: String
- priority: Int (1-5, 1 highest)
- status: EmailStatus enum
- scheduledAt: DateTime
- sentAt: DateTime
- failedAt: DateTime
- retryCount: Int
- maxRetries: Int
- errorMessage: String
- metadata: Json
- createdAt: DateTime
- updatedAt: DateTime

**EmailLog**
- id: String (cuid)
- queueId: String
- providerName: String
- messageId: String - provider's message ID
- toEmail: String
- subject: String
- status: EmailStatus enum
- statusCode: Int
- response: Json
- sentAt: DateTime
- deliveredAt: DateTime
- openedAt: DateTime
- clickedAt: DateTime
- bouncedAt: DateTime
- errorMessage: String
- metadata: Json
- createdAt: DateTime
- updatedAt: DateTime

**EmailTracking**
- id: String (cuid)
- logId: String
- trackingToken: String (unique)
- event: TrackingEvent enum - "sent", "delivered", "opened", "clicked", "bounced", "complained"
- eventData: Json
- ipAddress: String
- userAgent: String
- createdAt: DateTime

### Enums:

```prisma
enum EmailProviderType {
  GMAIL
  SENDGRID
  AWS_SES
  SMTP
  MOCK
}

enum EmailStatus {
  PENDING
  PROCESSING
  SENT
  DELIVERED
  OPENED
  CLICKED
  BOUNCED
  FAILED
  CANCELLED
}

enum TrackingEvent {
  SENT
  DELIVERED
  OPENED
  CLICKED
  BOUNCED
  COMPLAINED
  UNSUBSCRIBED
}
```

### Seed Data:
- Default email providers (Gmail with config from env)
- Default email templates:
  - Email verification template
  - Password reset template
  - Welcome email template
  - Password changed notification
  - Login notification

## 3. Project Structure

```
services/email-service/
├── src/
│   ├── controllers/
│   │   ├── emailController.ts        # Send email endpoints
│   │   ├── templateController.ts     # Template management
│   │   ├── providerController.ts     # Provider management
│   │   └── trackingController.ts     # Email tracking
│   ├── services/
│   │   ├── emailService.ts           # Core email logic
│   │   ├── queueService.ts           # Queue management
│   │   ├── templateService.ts        # Template rendering
│   │   ├── providerService.ts        # Provider management
│   │   ├── trackingService.ts        # Email tracking
│   │   └── rateLimitService.ts       # Rate limiting
│   ├── providers/
│   │   ├── EmailProvider.ts          # Base provider interface
│   │   ├── GmailProvider.ts          # Gmail implementation
│   │   ├── SendGridProvider.ts       # SendGrid implementation
│   │   ├── AWSSESProvider.ts         # AWS SES implementation
│   │   ├── SMTPProvider.ts           # Generic SMTP implementation
│   │   ├── MockProvider.ts           # Mock for testing
│   │   └── ProviderFactory.ts        # Provider factory
│   ├── models/
│   │   ├── emailModel.ts             # Email database operations
│   │   ├── templateModel.ts          # Template database operations
│   │   └── providerModel.ts          # Provider database operations
│   ├── middleware/
│   │   ├── authMiddleware.ts         # JWT validation
│   │   ├── rateLimitMiddleware.ts    # Rate limiting
│   │   ├── validation.ts             # Input validation
│   │   └── errorHandler.ts           # Error handling
│   ├── routes/
│   │   ├── emailRoutes.ts            # Email endpoints
│   │   ├── templateRoutes.ts         # Template endpoints
│   │   ├── providerRoutes.ts         # Provider endpoints
│   │   └── trackingRoutes.ts         # Tracking endpoints
│   ├── utils/
│   │   ├── templateEngine.ts         # Handlebars helper
│   │   ├── emailValidator.ts         # Email validation
│   │   ├── encryption.ts             # Config encryption
│   │   └── httpClient.ts             # Service communication
│   ├── workers/
│   │   └── queueProcessor.ts         # Background queue processor
│   └── index.ts                       # Entry point
├── templates/
│   ├── verification.hbs               # Email verification HTML
│   ├── verification.txt               # Email verification plain text
│   ├── password-reset.hbs             # Password reset HTML
│   ├── password-reset.txt             # Password reset plain text
│   ├── welcome.hbs                    # Welcome email HTML
│   ├── welcome.txt                    # Welcome email plain text
│   ├── password-changed.hbs           # Password changed HTML
│   └── login-notification.hbs         # Login notification HTML
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── tests/
│   ├── unit/
│   │   ├── emailService.test.ts
│   │   ├── queueService.test.ts
│   │   ├── templateService.test.ts
│   │   └── providers.test.ts
│   └── integration/
│       ├── sendEmail.test.ts
│       ├── queue.test.ts
│       └── templates.test.ts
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

### EmailService
- `sendEmail(emailData)`: Send single email
- `sendBulkEmail(emailDataArray)`: Send multiple emails
- `sendTemplateEmail(template, data, to)`: Send email using template
- `scheduleEmail(emailData, scheduledAt)`: Schedule email for later
- `cancelEmail(queueId)`: Cancel scheduled email
- `retryFailedEmail(queueId)`: Retry failed email
- `getEmailStatus(queueId)`: Get email status

### QueueService
- `enqueue(emailData)`: Add email to queue
- `dequeue()`: Get next emails to process
- `processQueue()`: Process pending emails
- `retryFailed()`: Retry failed emails
- `cleanupOldRecords()`: Cleanup old queue records
- `getQueueStats()`: Get queue statistics

### TemplateService
- `renderTemplate(templateName, data)`: Render template with data
- `validateTemplate(template)`: Validate template syntax
- `getTemplate(name)`: Get template by name
- `createTemplate(template)`: Create new template
- `updateTemplate(id, template)`: Update existing template
- `deleteTemplate(id)`: Delete template
- `listTemplates()`: List all templates

### ProviderService
- `getActiveProvider()`: Get currently active provider
- `switchProvider(name)`: Switch to different provider
- `sendWithProvider(provider, emailData)`: Send email with specific provider
- `sendWithFallback(emailData)`: Send with fallback mechanism
- `validateProviderConfig(provider)`: Validate provider configuration
- `testProvider(name)`: Test provider connection
- `getProviderStats(name)`: Get provider usage stats

### TrackingService
- `generateTrackingToken(logId)`: Generate unique tracking token
- `trackEvent(token, event, data)`: Track email event
- `getEmailTracking(logId)`: Get all tracking events for email
- `trackOpen(token, metadata)`: Track email open
- `trackClick(token, url, metadata)`: Track link click

### RateLimitService
- `checkRateLimit(email)`: Check if email can be sent
- `incrementCounter(email)`: Increment send counter
- `resetCounters()`: Reset hourly/daily counters
- `getUsageStats(email)`: Get usage statistics

## 5. Email Providers

### Base EmailProvider Interface
```typescript
interface EmailProvider {
  name: string;
  type: EmailProviderType;
  
  initialize(config: any): Promise<void>;
  validateConfig(config: any): boolean;
  sendEmail(emailData: EmailData): Promise<EmailResult>;
  getStatus(): ProviderStatus;
  testConnection(): Promise<boolean>;
}
```

### GmailProvider (Primary)
- Uses nodemailer with Gmail OAuth2/App Password
- Configuration: user, app password, from name
- Features: HTML/text emails, attachments
- Rate limits: Gmail's default limits

### SendGridProvider (Backup)
- Uses SendGrid API
- Configuration: API key, from email
- Features: Templates, analytics, webhooks
- Rate limits: Based on plan

### AWSSESProvider (Backup)
- Uses AWS SDK
- Configuration: access key, secret key, region
- Features: High volume, cost-effective
- Rate limits: Based on sending quota

### SMTPProvider (Fallback)
- Generic SMTP support
- Configuration: host, port, credentials
- Features: Universal compatibility
- Rate limits: Server-dependent

### MockProvider (Testing)
- Mock implementation for tests
- Stores emails in memory
- No actual sending

## 6. API Endpoints

### Email Operations
- `POST /api/email/send` - Send single email
- `POST /api/email/send-bulk` - Send multiple emails
- `POST /api/email/send-template` - Send using template
- `POST /api/email/schedule` - Schedule email
- `GET /api/email/status/:id` - Get email status
- `DELETE /api/email/:id` - Cancel scheduled email
- `POST /api/email/:id/retry` - Retry failed email

### Template Management
- `GET /api/templates` - List all templates
- `GET /api/templates/:id` - Get template details
- `POST /api/templates` - Create new template
- `PUT /api/templates/:id` - Update template
- `DELETE /api/templates/:id` - Delete template
- `POST /api/templates/:id/test` - Test template rendering
- `POST /api/templates/validate` - Validate template syntax

### Provider Management
- `GET /api/providers` - List all providers
- `GET /api/providers/active` - Get active provider
- `POST /api/providers` - Add new provider
- `PUT /api/providers/:id` - Update provider config
- `PUT /api/providers/:id/activate` - Set as active provider
- `DELETE /api/providers/:id` - Remove provider
- `POST /api/providers/:id/test` - Test provider connection
- `GET /api/providers/:id/stats` - Get provider statistics

### Tracking & Analytics
- `GET /api/tracking/:token` - Get tracking info
- `GET /api/tracking/:token/pixel.gif` - Tracking pixel
- `GET /api/tracking/link/:token` - Track link click
- `GET /api/analytics/summary` - Get email analytics summary
- `GET /api/analytics/by-template` - Analytics by template

### Queue Management (Internal/Admin)
- `GET /api/queue/stats` - Get queue statistics
- `GET /api/queue/pending` - List pending emails
- `GET /api/queue/failed` - List failed emails
- `POST /api/queue/retry-all` - Retry all failed emails
- `POST /api/queue/cleanup` - Cleanup old records

## 7. Template System

### Handlebars Templates
- Support variables: `{{variable}}`
- Support conditionals: `{{#if condition}}`
- Support loops: `{{#each items}}`
- Support partials: `{{> header}}`
- Custom helpers: `{{formatDate date}}`

### Default Templates

**Email Verification**
```handlebars
<h1>Verify Your Email</h1>
<p>Hi {{userName}},</p>
<p>Please verify your email by clicking the link below:</p>
<a href="{{verificationUrl}}">Verify Email</a>
<p>This link expires in {{expiresIn}} hours.</p>
```

**Password Reset**
```handlebars
<h1>Reset Your Password</h1>
<p>Hi {{userName}},</p>
<p>Click the link below to reset your password:</p>
<a href="{{resetUrl}}">Reset Password</a>
<p>If you didn't request this, please ignore this email.</p>
```

**Welcome Email**
```handlebars
<h1>Welcome to {{appName}}!</h1>
<p>Hi {{userName}},</p>
<p>Thank you for joining us. Here's what you can do next:</p>
<ul>
  <li>Complete your profile</li>
  <li>Explore features</li>
  <li>Connect with team</li>
</ul>
```

## 8. Queue Processing

### Background Worker
- Runs every 5 seconds (configurable)
- Processes emails in batches (10 at a time)
- Respects priority (1-5, 1 highest)
- Handles retries with exponential backoff
- Updates status in real-time
- Logs all operations

### Retry Strategy
- Max retries: 3 (configurable)
- Retry delays: 1min, 5min, 15min
- Exponential backoff
- Different delay for different error types
- Auto-fallback to backup provider after 2 failures

### Cleanup Strategy
- Remove successful emails after 7 days
- Keep failed emails for 30 days
- Archive old logs
- Cleanup tracking data after 90 days

## 9. Security Features

### Email Validation
- RFC 5322 compliant email validation
- DNS MX record verification (optional)
- Disposable email detection
- Spam trap detection
- Blacklist checking

### Rate Limiting
- Per email address: 100/hour, 1000/day
- Per service: Based on provider limits
- Per endpoint: Standard API rate limits
- Automatic backoff on limit reached

### Authentication
- JWT token validation from Auth Service
- Service-to-service authentication
- API key support for internal services
- RBAC integration for admin endpoints

### Data Protection
- Encrypt provider credentials
- Sanitize email content
- Remove tracking data on request
- GDPR compliance features
- Secure template storage

## 10. Monitoring & Logging

### Metrics
- Emails sent per hour/day
- Success/failure rates
- Average delivery time
- Queue depth
- Provider performance
- Template usage statistics

### Logging
- All email operations
- Provider switches
- Queue processing
- Failed attempts with reasons
- Rate limit hits
- Template rendering errors

### Health Checks
- Database connectivity
- Active provider status
- Queue processor status
- Template availability
- Rate limit service

## 11. Testing

### Unit Tests
- EmailService: send operations
- QueueService: queue management
- TemplateService: template rendering
- ProviderService: provider switching
- TrackingService: event tracking
- Each provider implementation

### Integration Tests
- Send email flow (end-to-end)
- Queue processing workflow
- Template rendering with real data
- Provider fallback mechanism
- Tracking pixel and link clicks
- Rate limiting scenarios

### Mock Provider
- Capture sent emails in memory
- Simulate success/failure scenarios
- Test retry logic
- Test fallback mechanism

## 12. Documentation

### README.md
- Service description and features
- Setup instructions
- Provider configuration guides
- Template creation guide
- API documentation with examples
- Environment variables
- Testing instructions
- Troubleshooting guide

### API Documentation
- Request/response examples
- Authentication requirements
- Rate limits
- Error codes
- Webhook setup (for tracking)

### Provider Setup Guides
- Gmail: App password setup
- SendGrid: API key setup
- AWS SES: IAM credentials setup
- SMTP: Generic configuration

### Dockerfile
- Multi-stage build
- Non-root user
- Health checks
- Queue processor as background service

## Implementation Order

1. Database and environment setup
2. Project structure and dependencies
3. Prisma schema, migrations, seed data
4. Base provider interface and factory
5. Gmail provider implementation
6. Template service with Handlebars
7. Email model and basic email service
8. Queue service and background processor
9. Tracking service
10. Rate limit service
11. Controllers and routes
12. Middleware (auth, validation, rate limit)
13. Main server with health checks
14. Unit tests for all services
15. Integration tests for flows
16. Additional providers (SendGrid, SES, SMTP)
17. Dockerfile and README
18. End-to-end testing

### To-dos

- [ ] Create 3 databases (dev/pro/test) via MCP and generate .env files with provider configurations
- [ ] Create directory structure, package.json with dependencies (nodemailer, handlebars, aws-sdk, @sendgrid/mail), and tsconfig.json
- [ ] Create Prisma schema with EmailProvider, EmailTemplate, EmailQueue, EmailLog, EmailTracking models and enums, run migrations, create seed data with default templates and Gmail provider
- [ ] Implement base EmailProvider interface, ProviderFactory, and MockProvider for testing
- [ ] Implement GmailProvider using nodemailer with Gmail authentication and send functionality
- [ ] Implement TemplateService with Handlebars engine, template rendering, validation, and management
- [ ] Implement EmailModel, TemplateModel, and ProviderModel for database operations
- [ ] Implement EmailService, ProviderService, TrackingService, and RateLimitService
- [ ] Implement QueueService with enqueue, dequeue, retry logic, and background queue processor worker
- [ ] Implement EmailController, TemplateController, ProviderController, and TrackingController
- [ ] Implement authMiddleware, rateLimitMiddleware, validation schemas, and errorHandler
- [ ] Implement emailRoutes, templateRoutes, providerRoutes, and trackingRoutes with proper middleware
- [ ] Implement main server with standardized logging, health checks, error handling, and queue processor startup
- [ ] Write unit tests for all services, providers, and components
- [ ] Write integration tests for email sending, queue processing, template rendering, and tracking flows
- [ ] Implement SendGridProvider, AWSSESProvider, and SMTPProvider with fallback mechanism
- [ ] Create Dockerfile with multi-stage build and comprehensive README.md with setup guides for all providers
