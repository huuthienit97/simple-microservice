export const SERVICE_CONFIGS = [
  {
    id: 'user-service',
    name: 'User Service',
    url: 'http://localhost:6001',
    port: 6001,
    description: 'Manages user accounts and profiles',
    endpoints: [
      { method: 'GET', path: '/api/users', description: 'Get all users', requiresAuth: true },
      { method: 'POST', path: '/api/users', description: 'Create new user', requiresAuth: true },
      { method: 'GET', path: '/api/users/:id', description: 'Get user by ID', requiresAuth: true },
      { method: 'PUT', path: '/api/users/:id', description: 'Update user', requiresAuth: true },
      { method: 'DELETE', path: '/api/users/:id', description: 'Delete user', requiresAuth: true },
    ]
  },
  {
    id: 'auth-service',
    name: 'Auth Service',
    url: 'http://localhost:6002',
    port: 6002,
    description: 'Handles authentication and authorization',
    endpoints: [
      { method: 'POST', path: '/api/auth/login', description: 'User login', requiresAuth: false },
      { method: 'POST', path: '/api/auth/register', description: 'User registration', requiresAuth: false },
      { method: 'GET', path: '/api/auth/verify', description: 'Verify token', requiresAuth: true },
      { method: 'POST', path: '/api/auth/logout', description: 'User logout', requiresAuth: true },
      { method: 'POST', path: '/api/auth/refresh', description: 'Refresh token', requiresAuth: true },
    ]
  },
  {
    id: 'email-service',
    name: 'Email Service',
    url: 'http://localhost:6003',
    port: 6003,
    description: 'Handles email sending and templates',
    endpoints: [
      { method: 'POST', path: '/api/test/email/send', description: 'Send test email', requiresAuth: true },
      { method: 'GET', path: '/api/queue/stats', description: 'Get queue statistics', requiresAuth: true },
      { method: 'GET', path: '/api/templates', description: 'Get email templates', requiresAuth: true },
      { method: 'GET', path: '/api/providers', description: 'Get email providers', requiresAuth: true },
    ]
  }
];

export const DEFAULT_ADMIN_CREDENTIALS = {
  email: 'huuthienit.2018@gmail.com',
  password: 'Thien@2025'
};

export const POLLING_INTERVAL = 5000; // 5 seconds

export const API_TIMEOUT = 10000; // 10 seconds

export const STATUS_COLORS = {
  healthy: 'text-success-600 bg-success-100',
  warning: 'text-warning-600 bg-warning-100',
  error: 'text-danger-600 bg-danger-100',
  unknown: 'text-gray-600 bg-gray-100'
} as const;
