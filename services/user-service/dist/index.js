"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const client_1 = require("@prisma/client");
const userModel_1 = require("./models/userModel");
const userService_1 = require("./services/userService");
const userController_1 = require("./controllers/userController");
const userRoutes_1 = require("./routes/userRoutes");
const errorHandler_1 = require("./middleware/errorHandler");
const cache_1 = require("./utils/cache");
const PORT = process.env.PORT || 6001;
const NODE_ENV = process.env.NODE_ENV || 'development';
const SERVICE_NAME = process.env.SERVICE_NAME || 'user-service';
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:3000';
const prisma = new client_1.PrismaClient({
    log: NODE_ENV === 'development' ? ['query', 'info', 'warn', 'error'] : ['error']
});
const userModel = new userModel_1.UserModel(prisma);
const userService = new userService_1.UserService(userModel, cache_1.cacheService);
const userController = new userController_1.UserController(userService);
const app = (0, express_1.default)();
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({
    origin: CORS_ORIGIN,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-User-ID']
}));
const limiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: {
        success: false,
        error: 'Too many requests from this IP, please try again later'
    },
    standardHeaders: true,
    legacyHeaders: false
});
app.use(limiter);
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`📝 ${req.method} ${req.path} - ${timestamp}`);
    next();
});
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        service: SERVICE_NAME,
        port: PORT,
        environment: NODE_ENV,
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        database: 'connected',
        cache: {
            size: cache_1.cacheService.size(),
            stats: cache_1.cacheService.getStats()
        }
    });
});
app.use('/api/users', (0, userRoutes_1.createUserRoutes)(userController));
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: `Welcome to ${SERVICE_NAME}`,
        version: '1.0.0',
        environment: NODE_ENV,
        endpoints: {
            health: '/health',
            users: '/api/users'
        }
    });
});
app.use(errorHandler_1.notFoundHandler);
app.use(errorHandler_1.errorHandler);
process.on('SIGTERM', async () => {
    console.log('🛑 SIGTERM received, shutting down gracefully...');
    await prisma.$disconnect();
    cache_1.cacheService.destroy();
    console.log('✅ Graceful shutdown completed');
    process.exit(0);
});
process.on('SIGINT', async () => {
    console.log('🛑 SIGINT received, shutting down gracefully...');
    await prisma.$disconnect();
    cache_1.cacheService.destroy();
    console.log('✅ Graceful shutdown completed');
    process.exit(0);
});
const server = app.listen(PORT, () => {
    console.log(`🚀 ${SERVICE_NAME} starting...`);
    console.log(`📍 Port: ${PORT}`);
    console.log(`🌍 Environment: ${NODE_ENV}`);
    console.log(`🗄️  Database: user-service-${NODE_ENV}`);
    console.log(`✅ Health check: http://localhost:${PORT}/health`);
    console.log(`🔗 API endpoints: http://localhost:${PORT}/api/users`);
});
process.on('uncaughtException', (error) => {
    console.error('💥 Uncaught Exception:', error);
    process.exit(1);
});
process.on('unhandledRejection', (reason, promise) => {
    console.error('💥 Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
});
exports.default = app;
//# sourceMappingURL=index.js.map