import { ServiceHealth, ServiceConfig } from '../types/service.types';
import { SERVICE_CONFIGS } from '../utils/constants';

class HealthService {
  private services: ServiceConfig[] = SERVICE_CONFIGS;

  async checkServiceHealth(service: ServiceConfig): Promise<ServiceHealth> {
    const startTime = Date.now();
    
    try {
      const response = await fetch(`${service.url}/health`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(5000), // 5 second timeout
      });

      const responseTime = Date.now() - startTime;
      const data = await response.json();

      let status: 'healthy' | 'warning' | 'error' | 'unknown' = 'unknown';
      
      if (response.ok) {
        if (responseTime < 1000) {
          status = 'healthy';
        } else if (responseTime < 3000) {
          status = 'warning';
        } else {
          status = 'error';
        }
      } else {
        status = 'error';
      }

      return {
        id: service.id,
        name: service.name,
        url: service.url,
        status,
        responseTime,
        lastCheck: new Date().toISOString(),
        uptime: data.uptime,
        environment: data.environment,
        version: data.version,
      };
    } catch (error) {
      const responseTime = Date.now() - startTime;
      
      return {
        id: service.id,
        name: service.name,
        url: service.url,
        status: 'error',
        responseTime,
        lastCheck: new Date().toISOString(),
      };
    }
  }

  async checkAllServices(): Promise<ServiceHealth[]> {
    const promises = this.services.map(service => this.checkServiceHealth(service));
    return Promise.all(promises);
  }

  getServiceConfigs(): ServiceConfig[] {
    return this.services;
  }

  getServiceById(id: string): ServiceConfig | undefined {
    return this.services.find(service => service.id === id);
  }
}

export const healthService = new HealthService();
