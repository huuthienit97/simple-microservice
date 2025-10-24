# Email Service

A comprehensive email service for microservice architecture with multi-provider support, template engine, database-based queue, and email tracking.

## Features

- **Multi-Provider Support**: Gmail, SendGrid, AWS SES, SMTP with fallback mechanism
- **Template Engine**: Handlebars-based email templates with custom helpers
- **Database Queue**: Scalable email queue without Redis dependency
- **Email Tracking**: Pixel tracking and link click tracking
- **Rate Limiting**: Per-email and service-level rate limiting
- **Comprehensive Logging**: Structured logging with health checks
- **RESTful API**: Complete API for email operations

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Auth Service  │    │   User Service  │    │  Other Services │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │  Email Service  │
                    │   Port: 6003    │
                    └─────────────────┘
                                 │
                    ┌─────────────────┐
                    │   PostgreSQL    │
                    │   (Neon Cloud)  │
                    └─────────────────┘
```

## Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL database (Neon Cloud)
- Email provider credentials

### Installation

1. **Clone and install dependencies:**
```bash
cd services/email-service
npm install
```

2. **Set up environment variables:**
```bash
# Copy environment file
cp .env.dev .env

# Edit .env with your configuration
nano .env
```

3. **Run database migrations:**
```bash
npx prisma migrate dev
npx prisma db seed
```

4. **Start the service:**
```bash
# Development
npm run dev

# Production
npm run build
npm run pro
```

## Environment Configuration

### Development (.env.dev)
```env
NODE_ENV=development
PORT=6003
DATABASE_URL=postgresql://.../email-service-dev

# Gmail Configuration
GMAIL_USER=your-email@gmail.com
GMAIL_APP_PASSWORD=your-app-password
GMAIL_FROM_NAME=Microservice App

# Queue Configuration
QUEUE_PROCESS_INTERVAL=5000
QUEUE_MAX_RETRIES=3
QUEUE_BATCH_SIZE=10

# Rate Limiting
EMAIL_RATE_LIMIT_PER_HOUR=100
EMAIL_RATE_LIMIT_PER_DAY=1000
```

### Production (.env.pro)
```env
NODE_ENV=production
PORT=6003
DATABASE_URL=postgresql://.../email-service-pro

# Gmail Configuration
GMAIL_USER=your-email@gmail.com
GMAIL_APP_PASSWORD=your-app-password
GMAIL_FROM_NAME=Your App Name

# Queue Configuration
QUEUE_PROCESS_INTERVAL=5000
QUEUE_MAX_RETRIES=3
QUEUE_BATCH_SIZE=50

# Rate Limiting
EMAIL_RATE_LIMIT_PER_HOUR=500
EMAIL_RATE_LIMIT_PER_DAY=5000
```

## Email Providers Setup

### 1. Gmail Provider (Primary)

1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate App Password:**
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate password for "Mail"
3. **Configure environment:**
```env
GMAIL_USER=your-email@gmail.com
GMAIL_APP_PASSWORD=your-16-character-app-password
GMAIL_FROM_NAME=Your App Name
```

### 2. SendGrid Provider (Backup)

1. **Create SendGrid account** at [sendgrid.com](https://sendgrid.com)
2. **Generate API Key:**
   - Go to Settings → API Keys
   - Create API Key with "Mail Send" permissions
3. **Configure environment:**
```env
SENDGRID_API_KEY=your-sendgrid-api-key
SENDGRID_FROM_EMAIL=noreply@yourdomain.com
SENDGRID_FROM_NAME=Your App Name
```

### 3. AWS SES Provider (Backup)

1. **Set up AWS SES:**
   - Create AWS account
   - Verify your domain/email in SES
   - Create IAM user with SES permissions
2. **Configure environment:**
```env
AWS_SES_ACCESS_KEY=your-access-key
AWS_SES_SECRET_KEY=your-secret-key
AWS_SES_REGION=us-east-1
AWS_SES_FROM_EMAIL=noreply@yourdomain.com
```

### 4. SMTP Provider (Fallback)

1. **Configure SMTP server:**
```env
SMTP_HOST=smtp.yourprovider.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-smtp-username
SMTP_PASSWORD=your-smtp-password
SMTP_FROM_EMAIL=noreply@yourdomain.com
```

## API Documentation

### Authentication

All API endpoints require authentication via JWT token:

```bash
curl -H "Authorization: Bearer <jwt-token>" \
     http://localhost:6003/api/email/send
```

### Email Operations

#### Send Single Email
```bash
POST /api/email/send
Content-Type: application/json

{
  "to": "user@example.com",
  "toName": "John Doe",
  "subject": "Welcome!",
  "htmlContent": "<h1>Welcome to our service!</h1>",
  "textContent": "Welcome to our service!",
  "priority": 3
}
```

#### Send Template Email
```bash
POST /api/email/send-template
Content-Type: application/json

{
  "templateName": "welcome",
  "templateData": {
    "userName": "John Doe",
    "appName": "My App"
  },
  "to": "user@example.com",
  "toName": "John Doe"
}
```

#### Send Bulk Emails
```bash
POST /api/email/send-bulk
Content-Type: application/json

{
  "emails": [
    {
      "to": "user1@example.com",
      "subject": "Bulk Email 1",
      "htmlContent": "<h1>Email 1</h1>"
    },
    {
      "to": "user2@example.com",
      "subject": "Bulk Email 2",
      "htmlContent": "<h1>Email 2</h1>"
    }
  ],
  "batchSize": 10,
  "delayBetweenBatches": 1000
}
```

#### Schedule Email
```bash
POST /api/email/schedule
Content-Type: application/json

{
  "emailData": {
    "to": "user@example.com",
    "subject": "Scheduled Email",
    "htmlContent": "<h1>This email was scheduled!</h1>"
  },
  "scheduledAt": "2024-01-01T12:00:00Z"
}
```

#### Get Email Status
```bash
GET /api/email/status/{emailId}
```

#### Retry Failed Email
```bash
POST /api/email/{emailId}/retry
```

#### Cancel Scheduled Email
```bash
DELETE /api/email/{emailId}
```

### Template Management

#### List Templates
```bash
GET /api/templates?category=transactional&isActive=true
```

#### Create Template
```bash
POST /api/templates
Content-Type: application/json

{
  "name": "welcome",
  "subject": "Welcome to {{appName}}!",
  "htmlTemplate": "<h1>Welcome {{userName}}!</h1><p>Thanks for joining {{appName}}.</p>",
  "textTemplate": "Welcome {{userName}}!\n\nThanks for joining {{appName}}.",
  "variables": {
    "userName": "string",
    "appName": "string"
  },
  "category": "transactional"
}
```

#### Test Template
```bash
POST /api/templates/{templateId}/test
Content-Type: application/json

{
  "sampleData": {
    "userName": "John Doe",
    "appName": "My App"
  }
}
```

### Provider Management

#### List Providers
```bash
GET /api/providers
```

#### Test Provider
```bash
POST /api/providers/{providerName}/test
```

#### Switch Provider
```bash
PUT /api/providers/{providerName}/activate
```

### Tracking & Analytics

#### Get Tracking Info
```bash
GET /api/tracking/{trackingToken}
```

#### Get Analytics
```bash
GET /api/tracking/analytics/summary?days=30
```

## Template System

### Handlebars Templates

Email templates use Handlebars syntax with custom helpers:

```handlebars
<h1>Welcome {{userName}}!</h1>
<p>Thank you for joining {{appName}}.</p>
<p>Your account was created on {{formatDate createdAt "date"}}.</p>

{{#if isPremium}}
  <p>You have premium access!</p>
{{/if}}

<ul>
  {{#each features}}
    <li>{{this}}</li>
  {{/each}}
</ul>
```

### Custom Helpers

- `{{formatDate date format}}` - Format dates
- `{{formatCurrency amount currency}}` - Format currency
- `{{uppercase text}}` - Convert to uppercase
- `{{lowercase text}}` - Convert to lowercase
- `{{capitalize text}}` - Capitalize first letter
- `{{truncate text length}}` - Truncate text
- `{{ifEquals a b}}` - Conditional comparison

### Default Templates

The service comes with pre-built templates:

- **Email Verification** (`email-verification`)
- **Password Reset** (`password-reset`)
- **Welcome Email** (`welcome`)
- **Password Changed** (`password-changed`)
- **Login Notification** (`login-notification`)

## Queue System

### Background Processing

The email queue runs as a background worker that:

- Processes emails every 5 seconds (configurable)
- Handles retries with exponential backoff
- Supports priority-based processing
- Automatically switches providers on failure

### Queue Management

```bash
# Get queue statistics
GET /api/queue/stats

# Retry all failed emails
POST /api/queue/retry-all

# Cleanup old records
POST /api/queue/cleanup
```

## Email Tracking

### Pixel Tracking

Add tracking pixels to emails:

```html
<img src="http://localhost:6003/api/tracking/{token}/pixel.gif" width="1" height="1" />
```

### Link Tracking

Wrap links with tracking:

```html
<a href="http://localhost:6003/api/tracking/link/{token}?url={originalUrl}">Click here</a>
```

### Tracking Events

- **SENT** - Email sent successfully
- **DELIVERED** - Email delivered to recipient
- **OPENED** - Email opened (pixel tracking)
- **CLICKED** - Link clicked
- **BOUNCED** - Email bounced
- **COMPLAINED** - Recipient marked as spam

## Rate Limiting

### Email Address Limits

- **Per hour**: 100 emails (configurable)
- **Per day**: 1000 emails (configurable)
- **Automatic backoff** when limits reached

### API Rate Limits

- **General API**: 100 requests/15 minutes
- **Email sending**: 50 requests/hour
- **Bulk emails**: 5 requests/hour
- **Template operations**: 20 requests/15 minutes

## Health Checks

### Basic Health Check
```bash
GET /health
```

### Detailed Health Check
```bash
GET /health/detailed
```

Returns:
- Service status
- Database connectivity
- Queue processor status
- Provider health
- Memory usage
- Queue statistics

## Docker Deployment

### Build Image
```bash
docker build -t email-service .
```

### Run Container
```bash
docker run -d \
  --name email-service \
  -p 6003:6003 \
  -e DATABASE_URL="postgresql://..." \
  -e GMAIL_USER="your-email@gmail.com" \
  -e GMAIL_APP_PASSWORD="your-app-password" \
  email-service
```

### Docker Compose
```yaml
version: '3.8'
services:
  email-service:
    build: .
    ports:
      - "6003:6003"
    environment:
      - DATABASE_URL=postgresql://...
      - GMAIL_USER=your-email@gmail.com
      - GMAIL_APP_PASSWORD=your-app-password
    depends_on:
      - postgres
    restart: unless-stopped

  postgres:
    image: postgres:15
    environment:
      - POSTGRES_DB=email-service
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

## Testing

### Unit Tests
```bash
npm run test:unit
```

### Integration Tests
```bash
npm run test:integration
```

### All Tests
```bash
npm run test:all
```

## Monitoring

### Logs

The service provides structured logging:

```json
{
  "timestamp": "2024-01-01T12:00:00Z",
  "level": "info",
  "service": "email-service",
  "message": "Email sent successfully",
  "emailId": "email_123",
  "provider": "gmail",
  "to": "user@example.com"
}
```

### Metrics

Key metrics to monitor:

- **Email send rate** (emails/minute)
- **Success rate** (delivered/sent)
- **Queue depth** (pending emails)
- **Provider health** (connection status)
- **Error rate** (failed/sent)

### Alerts

Set up alerts for:

- High error rate (>5%)
- Queue backlog (>1000 emails)
- Provider failures
- Database connectivity issues
- Memory usage (>80%)

## Troubleshooting

### Common Issues

1. **Gmail Authentication Failed**
   - Check app password is correct
   - Ensure 2FA is enabled
   - Verify account permissions

2. **Queue Not Processing**
   - Check queue processor status
   - Verify database connectivity
   - Check for provider failures

3. **High Memory Usage**
   - Monitor queue size
   - Check for memory leaks
   - Adjust batch size

4. **Rate Limit Exceeded**
   - Check email address limits
   - Verify provider quotas
   - Adjust rate limit settings

### Debug Mode

Enable debug logging:

```env
LOG_LEVEL=debug
DEBUG=email-service:*
```

### Database Issues

Check database connectivity:

```bash
npx prisma db push
npx prisma migrate status
```

## Security

### Best Practices

1. **Environment Variables**
   - Never commit secrets to version control
   - Use different credentials for each environment
   - Rotate credentials regularly

2. **API Security**
   - Use HTTPS in production
   - Implement proper CORS
   - Validate all inputs
   - Rate limit all endpoints

3. **Database Security**
   - Use connection pooling
   - Encrypt sensitive data
   - Regular backups
   - Access controls

## Contributing

1. Fork the repository
2. Create feature branch
3. Make changes
4. Add tests
5. Submit pull request

## License

MIT License - see LICENSE file for details.

## Support

For issues and questions:

1. Check the troubleshooting section
2. Review the logs
3. Create an issue on GitHub
4. Contact the development team

---

**Email Service** - Reliable email delivery for microservices 🚀
