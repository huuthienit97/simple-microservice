# Production Environment
NODE_ENV=production
PORT=6003
DATABASE_URL=postgresql://neondb_owner:npg_1dSngFweWr5X@ep-holy-glade-a1is5sh8-pooler.ap-southeast-1.aws.neon.tech/email-service-pro?channel_binding=require&sslmode=require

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
CORS_ORIGIN=https://yourdomain.com
SERVICE_NAME=email-service
SERVICE_VERSION=1.0.0
LOG_LEVEL=warn
DEBUG=

# Service URLs
AUTH_SERVICE_URL=http://localhost:6002
USER_SERVICE_URL=http://localhost:6001
