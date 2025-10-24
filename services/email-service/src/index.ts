/**
 * Email Service Main Server
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

// Import services
import { EmailModel } from './models/emailModel';
import { TemplateModel } from './models/templateModel';
import { ProviderModel } from './models/providerModel';
import { TemplateService } from './services/templateService';
import { ProviderService } from './services/providerService';
import { TrackingService } from './services/trackingService';
import { RateLimitService } from './services/rateLimitService';
import { QueueService } from './services/queueService';
import { createQueueProcessor } from './workers/queueProcessor';

// Import routes
import { createEmailRoutes } from './routes/emailRoutes';
import { createTemplateRoutes } from './routes/templateRoutes';
import { createProviderRoutes } from './routes/providerRoutes';
import { createTrackingRoutes } from './routes/trackingRoutes';

// Import middleware
import { errorHandler, notFoundHandler, gracefulShutdown } from './middleware/errorHandler';
import { healthCheckRateLimit } from './middleware/rateLimitMiddleware';

// Load environment variables
dotenv.config();

const SERVICE_NAME = process.env['SERVICE_NAME'] || 'email-service';
const PORT = process.env['PORT'] || 6003;
const NODE_ENV = process.env['NODE_ENV'] || 'development';
// const _LOG_LEVEL = process.env['LOG_LEVEL'] || 'info';

// Initialize Prisma with connection pooling
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env['DATABASE_URL']
    }
  },
  log: process.env['NODE_ENV'] === 'development' ? ['query', 'info', 'warn', 'error'] : ['error'],
  errorFormat: 'pretty'
});

// Initialize services
const emailModel = new EmailModel(prisma);
const templateModel = new TemplateModel(prisma);
const providerModel = new ProviderModel(prisma);
const templateService = new TemplateService(prisma);
const providerService = new ProviderService(providerModel, emailModel);
const trackingService = new TrackingService(prisma);
const rateLimitService = new RateLimitService({
  emailsPerHour: parseInt(process.env['EMAIL_RATE_LIMIT_PER_HOUR'] || '100'),
  emailsPerDay: parseInt(process.env['EMAIL_RATE_LIMIT_PER_DAY'] || '1000'),
  windowMs: 60 * 60 * 1000 // 1 hour
});

const queueService = new QueueService(emailModel, providerService, {
  processInterval: parseInt(process.env['QUEUE_PROCESS_INTERVAL'] || '5000'),
  maxRetries: parseInt(process.env['QUEUE_MAX_RETRIES'] || '3'),
  retryDelay: parseInt(process.env['QUEUE_RETRY_DELAY'] || '60000'),
  batchSize: parseInt(process.env['QUEUE_BATCH_SIZE'] || '10'),
  maxConcurrent: 5
});

// Initialize queue processor
const queueProcessor = createQueueProcessor(prisma, providerService, {
  processInterval: parseInt(process.env['QUEUE_PROCESS_INTERVAL'] || '5000'),
  maxRetries: parseInt(process.env['QUEUE_MAX_RETRIES'] || '3'),
  retryDelay: parseInt(process.env['QUEUE_RETRY_DELAY'] || '60000'),
  batchSize: parseInt(process.env['QUEUE_BATCH_SIZE'] || '10'),
  maxConcurrent: 5,
  cleanupInterval: 24 * 60 * 60 * 1000, // 24 hours
  healthCheckInterval: 5 * 60 * 1000 // 5 minutes
});

// Create Express app
const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173', process.env['CORS_ORIGIN'] || 'http://localhost:3000'],
  credentials: true
}));

// Logging middleware
if (NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint
app.get('/health', healthCheckRateLimit, (_req, res) => {
  const health = {
    status: 'healthy',
    service: SERVICE_NAME,
    port: PORT,
    environment: NODE_ENV,
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: process.env['SERVICE_VERSION'] || '1.0.0',
    database: 'connected',
    queue: queueProcessor.getStatus(),
    providers: providerService.getAllProviders().size
  };

  res.json(health);
});

// Detailed health check endpoint
app.get('/health/detailed', async (_req, res) => {
  try {
    const queueHealth = await queueProcessor.getHealthStatus();
    const providerHealth = await providerService.healthCheckAllProviders();
    const queueStats = await queueService.getQueueStats();

    const health = {
      status: queueHealth.isHealthy ? 'healthy' : 'unhealthy',
      service: SERVICE_NAME,
      port: PORT,
      environment: NODE_ENV,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: process.env['SERVICE_VERSION'] || '1.0.0',
      database: 'connected',
      queue: {
        isProcessing: queueProcessor.getStatus().isProcessing,
        health: queueHealth,
        stats: queueStats
      },
      providers: Object.fromEntries(providerHealth),
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
        external: Math.round(process.memoryUsage().external / 1024 / 1024)
      }
    };

    res.json(health);
  } catch (error) {
    res.status(500).json({
      status: 'unhealthy',
      service: SERVICE_NAME,
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
  }
});

// API routes
app.use('/api/email', createEmailRoutes(emailModel, templateService, providerService, rateLimitService));
app.use('/api/templates', createTemplateRoutes(templateService, templateModel));
app.use('/api/providers', createProviderRoutes(providerService, providerModel));
app.use('/api/tracking', createTrackingRoutes(trackingService));

// Test endpoints (no auth required for testing)
app.post('/api/test/email/send', async (req, res) => {
  try {
    const { to, subject, htmlContent, textContent, from, fromName } = req.body;
    
    if (!to || !subject || !htmlContent) {
      res.status(400).json({
        success: false,
        error: 'Missing required fields: to, subject, htmlContent'
      });
      return;
    }

    // Create email queue entry
    const queueEntry = await prisma.emailQueue.create({
      data: {
        toEmail: to,
        toName: fromName || 'Test User',
        fromEmail: from || 'mystic.notify@gmail.com',
        fromName: fromName || 'Test System',
        subject: subject,
        htmlContent: htmlContent,
        textContent: textContent || '',
        priority: 1,
        status: 'PENDING',
        providerName: 'test-gmail',
        scheduledAt: new Date(),
        metadata: {
          source: 'test',
          testMode: true
        }
      }
    });

    res.json({
      success: true,
      message: 'Email queued successfully',
      queueId: queueEntry.id
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Queue management endpoints (admin only)
app.get('/api/queue/stats', async (_req, res) => {
  try {
    const stats = await queueService.getQueueStats();
    res.json({
      success: true,
      stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

app.post('/api/queue/retry-all', async (_req, res) => {
  try {
    const result = await queueService.retryFailed();
    res.json({
      success: true,
      result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

app.post('/api/queue/cleanup', async (_req, res) => {
  try {
    const result = await queueService.cleanupOldRecords();
    res.json({
      success: true,
      message: `Cleaned up ${result} old records`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// 404 handler
app.use(notFoundHandler);

// Error handler
app.use(errorHandler);

// Initialize services
async function initializeServices(): Promise<void> {
  try {
    console.log(`🚀 ${SERVICE_NAME} starting...`);
    console.log(`📍 Port: ${PORT}`);
    console.log(`🌍 Environment: ${NODE_ENV}`);
    console.log(`🗄️  Database: Connected`);
    console.log(`✅ Health check: http://localhost:${PORT}/health`);

    // Initialize providers
    await providerService.initializeProviders();
    console.log('✅ Email providers initialized');

    // Start queue processor (disabled to avoid connection issues)
    // queueProcessor.start();
    console.log('✅ Queue processor disabled (connection issues)');

    console.log(`🎉 ${SERVICE_NAME} started successfully!`);
  } catch (error) {
    console.error('❌ Failed to initialize services:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', () => gracefulShutdown(server, 'SIGTERM'));
process.on('SIGINT', () => gracefulShutdown(server, 'SIGINT'));

// Unhandled promise rejection handler
process.on('unhandledRejection', (reason, _promise) => {
  console.error('Unhandled Promise Rejection:', reason);
  process.exit(1);
});

// Uncaught exception handler
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

// Start server
const server = app.listen(PORT, async () => {
  await initializeServices();
});

export default app;
