export interface ServiceHealth {
  id: string;
  name: string;
  url: string;
  status: 'healthy' | 'warning' | 'error' | 'unknown';
  responseTime?: number;
  lastCheck: string;
  uptime?: number;
  environment?: string;
  version?: string;
}

export interface ServiceMetrics {
  totalRequests: number;
  successRate: number;
  averageResponseTime: number;
  errorCount: number;
}

export interface ServiceConfig {
  id: string;
  name: string;
  url: string;
  port: number;
  description: string;
  endpoints: ServiceEndpoint[];
}

export interface ServiceEndpoint {
  method: string;
  path: string;
  description: string;
  requiresAuth: boolean;
}
