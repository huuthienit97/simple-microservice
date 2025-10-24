"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.server = exports.app = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const dotenv_1 = __importDefault(require("dotenv"));
const authController_1 = require("./controllers/authController");
const rbacController_1 = require("./controllers/rbacController");
const passwordController_1 = require("./controllers/passwordController");
const sessionController_1 = require("./controllers/sessionController");
const authRoutes_1 = require("./routes/authRoutes");
const rbacRoutes_1 = require("./routes/rbacRoutes");
const passwordRoutes_1 = require("./routes/passwordRoutes");
const sessionRoutes_1 = require("./routes/sessionRoutes");
const errorHandler_1 = require("./middleware/errorHandler");
dotenv_1.default.config();
const app = (0, express_1.default)();
exports.app = app;
const PORT = process.env.PORT || 6002;
const SERVICE_NAME = process.env.SERVICE_NAME || 'auth-service';
const NODE_ENV = process.env.NODE_ENV || 'development';
console.log(`🚀 ${SERVICE_NAME} starting...`);
console.log(`📍 Port: ${PORT}`);
console.log(`🌍 Environment: ${NODE_ENV}`);
console.log(`🗄️  Database: ${process.env.DATABASE_URL?.split('@')[1]?.split('?')[0] || 'unknown'}`);
console.log(`✅ Health check: http://localhost:${PORT}/health`);
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
}));
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
if (NODE_ENV === 'development') {
    app.use((0, morgan_1.default)('dev'));
}
else {
    app.use((0, morgan_1.default)('combined'));
}
app.use((req, res, next) => {
    req.headers['x-request-id'] = req.headers['x-request-id'] || `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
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
        version: process.env.SERVICE_VERSION || '1.0.0',
    });
});
const authController = new authController_1.AuthController();
const rbacController = new rbacController_1.RBACController();
const passwordController = new passwordController_1.PasswordController();
const sessionController = new sessionController_1.SessionController();
app.use('/api/auth', (0, authRoutes_1.createAuthRoutes)(authController));
app.use('/api/rbac', (0, rbacRoutes_1.createRBACRoutes)(rbacController));
app.use('/api/auth', (0, passwordRoutes_1.createPasswordRoutes)(passwordController));
app.use('/api/auth', (0, sessionRoutes_1.createSessionRoutes)(sessionController));
app.use(errorHandler_1.notFoundHandler);
app.use(errorHandler_1.errorHandler);
process.on('SIGTERM', () => {
    console.log('🛑 SIGTERM received, shutting down gracefully...');
    process.exit(0);
});
process.on('SIGINT', () => {
    console.log('🛑 SIGINT received, shutting down gracefully...');
    process.exit(0);
});
const server = app.listen(PORT, () => {
    console.log(`✅ ${SERVICE_NAME} is running on port ${PORT}`);
    console.log(`🌍 Environment: ${NODE_ENV}`);
    console.log(`🔗 Health check: http://localhost:${PORT}/health`);
    console.log(`📚 API docs: http://localhost:${PORT}/api`);
});
exports.server = server;
exports.default = app;
//# sourceMappingURL=index.js.map