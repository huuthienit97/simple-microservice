# Admin Dashboard

A production-ready Admin Dashboard for monitoring and testing microservice architecture.

## Features

- **Service Health Monitoring**: Real-time monitoring of all microservices with polling
- **API Testing Interface**: Test APIs with custom requests and view responses
- **Authentication**: Secure login with Auth Service integration
- **Responsive Design**: Modern UI with Tailwind CSS
- **Real-time Updates**: Automatic polling every 5 seconds

## Tech Stack

- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **State Management**: React Context + Hooks
- **Authentication**: Auth Service integration
- **Port**: 3000

## Services Integration

- **User Service** (Port 6001): User management and profiles
- **Auth Service** (Port 6002): Authentication and authorization
- **Email Service** (Port 6003): Email sending and templates

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Running microservices (User, Auth, Email services)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

### Default Credentials

- **Email**: `huuthienit.2018@gmail.com`
- **Password**: `Thien@2025`

## Environment Variables

Create a `.env` file in the root directory:

```env
VITE_USER_SERVICE_URL=http://localhost:6001
VITE_AUTH_SERVICE_URL=http://localhost:6002
VITE_EMAIL_SERVICE_URL=http://localhost:6003
VITE_POLLING_INTERVAL=5000
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Features Overview

### Dashboard
- Service health overview
- Real-time status monitoring
- Response time tracking
- Uptime monitoring

### API Testing
- Pre-configured endpoints for all services
- Custom request builder
- Response viewer with JSON formatting
- Request history
- Authentication support

### Service Monitoring
- Health check endpoints
- Status indicators (healthy/warning/error)
- Response time metrics
- Environment and version info

## API Endpoints

### User Service
- `GET /api/users` - Get all users
- `POST /api/users` - Create new user
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Auth Service
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/verify` - Verify token
- `POST /api/auth/logout` - User logout

### Email Service
- `POST /api/test/email/send` - Send test email
- `GET /api/queue/stats` - Get queue statistics
- `GET /api/templates` - Get email templates
- `GET /api/providers` - Get email providers

## Backend CORS Configuration

Make sure your microservices allow CORS for the dashboard:

```typescript
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173'],
  credentials: true
}));
```

## Security

- JWT token authentication
- Secure token storage in localStorage
- Automatic token refresh
- Request timeout handling
- Input validation and sanitization

## Performance

- Lazy loading components
- Memoized computations
- Debounced API calls
- Cached service health data
- Optimized bundle size

## Deployment

1. Build the project:
```bash
npm run build
```

2. Deploy the `dist` folder to your hosting provider

3. Configure environment variables for production

4. Ensure HTTPS is enabled

## Troubleshooting

### Services Not Loading
- Check if microservices are running
- Verify CORS configuration
- Check network connectivity

### Authentication Issues
- Verify Auth Service is running
- Check token validity
- Clear localStorage if needed

### API Testing Issues
- Ensure services are accessible
- Check authentication tokens
- Verify endpoint URLs

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.