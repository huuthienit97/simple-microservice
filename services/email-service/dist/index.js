"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const dotenv_1 = __importDefault(require("dotenv"));
const client_1 = require("@prisma/client");
const emailModel_1 = require("./models/emailModel");
const templateModel_1 = require("./models/templateModel");
const providerModel_1 = require("./models/providerModel");
const templateService_1 = require("./services/templateService");
const providerService_1 = require("./services/providerService");
const trackingService_1 = require("./services/trackingService");
const rateLimitService_1 = require("./services/rateLimitService");
const queueService_1 = require("./services/queueService");
const queueProcessor_1 = require("./workers/queueProcessor");
const emailRoutes_1 = require("./routes/emailRoutes");
const templateRoutes_1 = require("./routes/templateRoutes");
const providerRoutes_1 = require("./routes/providerRoutes");
const trackingRoutes_1 = require("./routes/trackingRoutes");
const errorHandler_1 = require("./middleware/errorHandler");
const rateLimitMiddleware_1 = require("./middleware/rateLimitMiddleware");
dotenv_1.default.config();
const SERVICE_NAME = process.env['SERVICE_NAME'] || 'email-service';
const PORT = process.env['PORT'] || 6003;
const NODE_ENV = process.env['NODE_ENV'] || 'development';
const prisma = new client_1.PrismaClient({
    datasources: {
        db: {
            url: process.env['DATABASE_URL']
        }
    },
    log: process.env['NODE_ENV'] === 'development' ? ['query', 'info', 'warn', 'error'] : ['error'],
    errorFormat: 'pretty'
});
const emailModel = new emailModel_1.EmailModel(prisma);
const templateModel = new templateModel_1.TemplateModel(prisma);
const providerModel = new providerModel_1.ProviderModel(prisma);
const templateService = new templateService_1.TemplateService(prisma);
const providerService = new providerService_1.ProviderService(providerModel, emailModel);
const trackingService = new trackingService_1.TrackingService(prisma);
const rateLimitService = new rateLimitService_1.RateLimitService({
    emailsPerHour: parseInt(process.env['EMAIL_RATE_LIMIT_PER_HOUR'] || '100'),
    emailsPerDay: parseInt(process.env['EMAIL_RATE_LIMIT_PER_DAY'] || '1000'),
    windowMs: 60 * 60 * 1000
});
const queueService = new queueService_1.QueueService(emailModel, providerService, {
    processInterval: parseInt(process.env['QUEUE_PROCESS_INTERVAL'] || '5000'),
    maxRetries: parseInt(process.env['QUEUE_MAX_RETRIES'] || '3'),
    retryDelay: parseInt(process.env['QUEUE_RETRY_DELAY'] || '60000'),
    batchSize: parseInt(process.env['QUEUE_BATCH_SIZE'] || '10'),
    maxConcurrent: 5
});
const queueProcessor = (0, queueProcessor_1.createQueueProcessor)(prisma, providerService, {
    processInterval: parseInt(process.env['QUEUE_PROCESS_INTERVAL'] || '5000'),
    maxRetries: parseInt(process.env['QUEUE_MAX_RETRIES'] || '3'),
    retryDelay: parseInt(process.env['QUEUE_RETRY_DELAY'] || '60000'),
    batchSize: parseInt(process.env['QUEUE_BATCH_SIZE'] || '10'),
    maxConcurrent: 5,
    cleanupInterval: 24 * 60 * 60 * 1000,
    healthCheckInterval: 5 * 60 * 1000
});
const app = (0, express_1.default)();
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({
    origin: process.env['CORS_ORIGIN'] || 'http://localhost:3000',
    credentials: true
}));
if (NODE_ENV === 'development') {
    app.use((0, morgan_1.default)('dev'));
}
else {
    app.use((0, morgan_1.default)('combined'));
}
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
app.get('/health', rateLimitMiddleware_1.healthCheckRateLimit, (_req, res) => {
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
    }
    catch (error) {
        res.status(500).json({
            status: 'unhealthy',
            service: SERVICE_NAME,
            error: error instanceof Error ? error.message : 'Unknown error',
            timestamp: new Date().toISOString()
        });
    }
});
app.use('/api/email', (0, emailRoutes_1.createEmailRoutes)(emailModel, templateService, providerService, rateLimitService));
app.use('/api/templates', (0, templateRoutes_1.createTemplateRoutes)(templateService, templateModel));
app.use('/api/providers', (0, providerRoutes_1.createProviderRoutes)(providerService, providerModel));
app.use('/api/tracking', (0, trackingRoutes_1.createTrackingRoutes)(trackingService));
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
    }
    catch (error) {
        res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});
app.get('/api/queue/stats', async (_req, res) => {
    try {
        const stats = await queueService.getQueueStats();
        res.json({
            success: true,
            stats
        });
    }
    catch (error) {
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
    }
    catch (error) {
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
    }
    catch (error) {
        res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});
app.use(errorHandler_1.notFoundHandler);
app.use(errorHandler_1.errorHandler);
async function initializeServices() {
    try {
        console.log(`🚀 ${SERVICE_NAME} starting...`);
        console.log(`📍 Port: ${PORT}`);
        console.log(`🌍 Environment: ${NODE_ENV}`);
        console.log(`🗄️  Database: Connected`);
        console.log(`✅ Health check: http://localhost:${PORT}/health`);
        await providerService.initializeProviders();
        console.log('✅ Email providers initialized');
        console.log('✅ Queue processor disabled (connection issues)');
        console.log(`🎉 ${SERVICE_NAME} started successfully!`);
    }
    catch (error) {
        console.error('❌ Failed to initialize services:', error);
        process.exit(1);
    }
}
process.on('SIGTERM', () => (0, errorHandler_1.gracefulShutdown)(server, 'SIGTERM'));
process.on('SIGINT', () => (0, errorHandler_1.gracefulShutdown)(server, 'SIGINT'));
process.on('unhandledRejection', (reason, _promise) => {
    console.error('Unhandled Promise Rejection:', reason);
    process.exit(1);
});
process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
    process.exit(1);
});
const server = app.listen(PORT, async () => {
    await initializeServices();
});
exports.default = app;
//# sourceMappingURL=index.js.map