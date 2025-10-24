# Multi-stage Dockerfile for Email Service

# Stage 1: Build stage
FROM node:18-alpine AS builder

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./

# Install dependencies
RUN npm ci --only=production && npm cache clean --force

# Copy source code
COPY src/ ./src/
COPY prisma/ ./prisma/

# Build the application
RUN npm run build

# Stage 2: Production stage
FROM node:18-alpine AS production

# Create app user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S emailservice -u 1001

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install only production dependencies
RUN npm ci --only=production && npm cache clean --force

# Copy built application from builder stage
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma

# Copy environment files
COPY .env.dev .env.dev
COPY .env.pro .env.pro
COPY .env.test .env.test

# Create necessary directories
RUN mkdir -p /app/logs && \
    mkdir -p /app/templates && \
    chown -R emailservice:nodejs /app

# Switch to non-root user
USER emailservice

# Expose port
EXPOSE 6003

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:6003/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

# Set environment variables
ENV NODE_ENV=production
ENV PORT=6003
ENV SERVICE_NAME=email-service
ENV SERVICE_VERSION=1.0.0

# Start the application
CMD ["node", "dist/index.js"]
