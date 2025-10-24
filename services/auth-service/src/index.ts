/**
 * Auth Service - Main entry point
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

// Import controllers
import { AuthController } from './controllers/authController';
import { RBACController } from './controllers/rbacController';
import { PasswordController } from './controllers/passwordController';
import { SessionController } from './controllers/sessionController';

// Import routes
import { createAuthRoutes } from './routes/authRoutes';
import { createRBACRoutes } from './routes/rbacRoutes';
import { createPasswordRoutes } from './routes/passwordRoutes';
import { createSessionRoutes } from './routes/sessionRoutes';

// Import middleware
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 6002;
const SERVICE_NAME = process.env.SERVICE_NAME || 'auth-service';
const NODE_ENV = process.env.NODE_ENV || 'development';

// Standardized logging
console.log(`🚀 ${SERVICE_NAME} starting...`);
console.log(`📍 Port: ${PORT}`);
console.log(`🌍 Environment: ${NODE_ENV}`);
console.log(`🗄️  Database: ${process.env.DATABASE_URL?.split('@')[1]?.split('?')[0] || 'unknown'}`);
console.log(`✅ Health check: http://localhost:${PORT}/health`);

// Security middleware
app.use(helmet());

// CORS middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173', process.env.CORS_ORIGIN || 'http://localhost:3000'],
  credentials: true,
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging middleware
if (NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Request ID middleware
app.use((req, res, next) => {
  req.headers['x-request-id'] = req.headers['x-request-id'] || `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  next();
});

// Health check endpoint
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

// API routes
const authController = new AuthController();
const rbacController = new RBACController();
const passwordController = new PasswordController();
const sessionController = new SessionController();

// Mount routes
app.use('/api/auth', createAuthRoutes(authController));
app.use('/api/rbac', createRBACRoutes(rbacController));
app.use('/api/auth', createPasswordRoutes(passwordController));
app.use('/api/auth', createSessionRoutes(sessionController));

// 404 handler
app.use(notFoundHandler);

// Error handler
app.use(errorHandler);

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('🛑 SIGINT received, shutting down gracefully...');
  process.exit(0);
});

// Start server
const server = app.listen(PORT, () => {
  console.log(`✅ ${SERVICE_NAME} is running on port ${PORT}`);
  console.log(`🌍 Environment: ${NODE_ENV}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/health`);
  console.log(`📚 API docs: http://localhost:${PORT}/api`);
});

// Export for testing
export { app, server };

export default app;
