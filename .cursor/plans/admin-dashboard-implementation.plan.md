# Admin Dashboard Implementation Plan

## Overview

Create a production-ready Admin Dashboard for monitoring and testing the microservice architecture (User Service, Auth Service, Email Service).

## Tech Stack

- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **State Management**: React Context + Hooks
- **Authentication**: Auth Service integration
- **Port**: 3000
- **Real-time Updates**: Polling every 5 seconds

## Project Structure

```
client/
└── admin-dashboard/
    ├── public/
    │   └── favicon.ico
    ├── src/
    │   ├── components/
    │   │   ├── Layout/
    │   │   │   ├── Header.tsx
    │   │   │   ├── Sidebar.tsx
    │   │   │   └── Layout.tsx
    │   │   ├── ServiceMonitor/
    │   │   │   ├── ServiceCard.tsx
    │   │   │   ├── ServiceList.tsx
    │   │   │   └── ServiceHealth.tsx
    │   │   ├── ApiTester/
    │   │   │   ├── ApiTester.tsx
    │   │   │   ├── RequestForm.tsx
    │   │   │   ├── ResponseViewer.tsx
    │   │   │   └── EndpointSelector.tsx
    │   │   ├── Auth/
    │   │   │   ├── LoginForm.tsx
    │   │   │   └── ProtectedRoute.tsx
    │   │   └── Common/
    │   │       ├── Button.tsx
    │   │       ├── Card.tsx
    │   │       ├── Loading.tsx
    │   │       └── StatusBadge.tsx
    │   ├── services/
    │   │   ├── api.ts
    │   │   ├── healthService.ts
    │   │   └── authService.ts
    │   ├── contexts/
    │   │   └── AuthContext.tsx
    │   ├── hooks/
    │   │   ├── useServiceHealth.ts
    │   │   ├── useAuth.ts
    │   │   └── usePolling.ts
    │   ├── types/
    │   │   ├── service.types.ts
    │   │   └── api.types.ts
    │   ├── utils/
    │   │   ├── constants.ts
    │   │   └── helpers.ts
    │   ├── pages/
    │   │   ├── Dashboard.tsx
    │   │   ├── Login.tsx
    │   │   ├── ApiTesting.tsx
    │   │   └── NotFound.tsx
    │   ├── App.tsx
    │   ├── main.tsx
    │   └── index.css
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts
    ├── tailwind.config.js
    ├── postcss.config.js
    └── README.md
```

## Implementation Steps

### 1. Project Setup

- Create `client/admin-dashboard` directory
- Initialize Vite + React + TypeScript project
- Install dependencies: axios, react-router-dom, tailwindcss
- Configure Tailwind CSS and PostCSS
- Setup TypeScript configuration
- Create base project structure

### 2. Authentication System

- Implement AuthContext for global auth state
- Create LoginForm component with Auth Service integration
- Build ProtectedRoute component for route protection
- Add token storage in localStorage
- Implement auto-login on page refresh
- Add logout functionality

**Auth Service Integration:**

- POST `/api/auth/login` - Login with email/password
- GET `/api/auth/verify` - Verify token validity
- Use default admin: `huuthienit.2018@gmail.com` / `Thien@2025`

### 3. Service Health Monitoring

- Create ServiceCard component to display service status
- Implement useServiceHealth hook with polling (5s interval)
- Build ServiceList component to show all services
- Add health check API calls to all services
- Display response time, status, and last check timestamp
- Color-coded status indicators (green/yellow/red)

**Health Check Endpoints:**

- GET `http://localhost:6001/health` - User Service
- GET `http://localhost:6002/health` - Auth Service  
- GET `http://localhost:6003/health` - Email Service

### 4. API Testing Interface

- Create ApiTester component with request form
- Build EndpointSelector with pre-configured endpoints
- Implement RequestForm for method, headers, body input
- Add ResponseViewer with JSON formatting
- Support for GET, POST, PUT, DELETE methods
- Add request history and saved requests
- Include common test scenarios

**Pre-configured Endpoints:**

```typescript
User Service:
- GET /api/users
- POST /api/users
- GET /api/users/:id
- PUT /api/users/:id
- DELETE /api/users/:id

Auth Service:
- POST /api/auth/login
- POST /api/auth/register
- GET /api/auth/verify
- POST /api/auth/logout

Email Service:
- POST /api/test/email/send
- GET /api/queue/stats
- GET /api/templates
- GET /api/providers
```

### 5. Dashboard UI/UX

- Create responsive Layout with Header and Sidebar
- Build Dashboard page with service overview
- Add real-time updates with polling
- Implement error handling and notifications
- Add loading states and skeleton screens
- Create modern, clean UI with Tailwind CSS
- Add dark mode support (optional)

### 6. Additional Features

- Service metrics display (response time charts)
- Email queue statistics viewer
- Database connection status
- Error logs viewer
- Auto-refresh toggle
- Manual refresh button
- Export API test results

### 7. Configuration & Environment

- Create `.env` file for API URLs
- Add CORS configuration to backend services
- Setup proxy in Vite config if needed
- Configure production build settings

### 8. Testing & Documentation

- Create README with setup instructions
- Add component documentation
- Test all API endpoints
- Verify authentication flow
- Test responsive design
- Create user guide for dashboard

## Key Files to Create

### package.json

```json
{
  "name": "admin-dashboard",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "axios": "^1.6.2"
  },
  "devDependencies": {
    "@types/react": "^18.2.43",
    "@types/react-dom": "^18.2.17",
    "@vitejs/plugin-react": "^4.2.1",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.32",
    "tailwindcss": "^3.3.6",
    "typescript": "^5.3.3",
    "vite": "^5.0.8"
  }
}
```

### vite.config.ts

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:6001',
        changeOrigin: true,
        rewrite: (path) => path
      }
    }
  }
})
```

### .env

```env
VITE_USER_SERVICE_URL=http://localhost:6001
VITE_AUTH_SERVICE_URL=http://localhost:6002
VITE_EMAIL_SERVICE_URL=http://localhost:6003
VITE_POLLING_INTERVAL=5000
```

## Backend CORS Configuration

Update each service to allow dashboard access:

**services/*/src/index.ts:**

```typescript
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173'],
  credentials: true
}));
```

## Security Considerations

- Store JWT token securely in localStorage
- Implement token refresh mechanism
- Add request timeout handling
- Validate all user inputs
- Sanitize API responses
- Use HTTPS in production
- Implement rate limiting awareness

## Performance Optimization

- Lazy load components
- Memoize expensive computations
- Debounce API calls
- Cache service health data
- Optimize bundle size
- Use code splitting

## Deployment Notes

- Build production bundle: `npm run build`
- Deploy static files to CDN or hosting
- Configure environment variables
- Setup HTTPS
- Add monitoring and analytics
- Configure backup and recovery

## Implementation Todos

- [ ] Initialize Vite + React + TypeScript project with Tailwind CSS
- [ ] Implement authentication system with Auth Service integration
- [ ] Build service health monitoring with real-time polling
- [ ] Create API testing interface with pre-configured endpoints
- [ ] Build dashboard UI with responsive layout and components
- [ ] Update backend services to allow dashboard CORS
- [ ] Test all features and create documentation