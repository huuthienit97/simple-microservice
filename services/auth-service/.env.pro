# Production Environment
NODE_ENV=production
PORT=6002
DATABASE_URL=postgresql://neondb_owner:npg_EZyDWoIQd5r0@ep-wild-mountain-a1zlhytt-pooler.ap-southeast-1.aws.neon.tech/auth-service-pro?sslmode=require&channel_binding=require
JWT_SECRET=7x9Km2Pq8Rv4St6Uw1Yz3Ab5Cd8Ef0Gh2Jk4Lm6Np8Qr0St2Uv4Wx6Yz8Ab0Cd2Ef4Gh6Jk8Lm0Np2Qr4St6Uv8Wx0Yz2Ab4Cd6Ef8Gh0Jk2Lm4Np6Qr8==
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
PASSWORD_SALT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_ATTEMPTS=5
LOCKOUT_DURATION_MS=1800000
CORS_ORIGIN=https://yourdomain.com
SERVICE_NAME=auth-service
SERVICE_VERSION=1.0.0
USER_SERVICE_URL=http://localhost:6001
EMAIL_SERVICE_URL=http://localhost:6003
LOG_LEVEL=warn
DEBUG=
