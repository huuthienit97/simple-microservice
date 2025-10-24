import { useState, useEffect, useCallback } from 'react';
import { ServiceHealth } from '../types/service.types';
import { healthService } from '../services/healthService';
import { POLLING_INTERVAL } from '../utils/constants';

export const useServiceHealth = (autoRefresh: boolean = true) => {
  const [services, setServices] = useState<ServiceHealth[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<string | null>(null);

  const refreshServices = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const healthData = await healthService.checkAllServices();
      setServices(healthData);
      setLastUpdate(new Date().toISOString());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch service health');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Initial load
    refreshServices();

    if (autoRefresh) {
      const interval = setInterval(refreshServices, POLLING_INTERVAL);
      return () => clearInterval(interval);
    }
  }, [autoRefresh, refreshServices]);

  const getServiceById = useCallback((id: string): ServiceHealth | undefined => {
    return services.find(service => service.id === id);
  }, [services]);

  const getHealthyServices = useCallback((): ServiceHealth[] => {
    return services.filter(service => service.status === 'healthy');
  }, [services]);

  const getUnhealthyServices = useCallback((): ServiceHealth[] => {
    return services.filter(service => service.status !== 'healthy');
  }, [services]);

  const getOverallStatus = useCallback((): 'healthy' | 'warning' | 'error' => {
    if (services.length === 0) return 'error';
    
    const hasError = services.some(service => service.status === 'error');
    const hasWarning = services.some(service => service.status === 'warning');
    
    if (hasError) return 'error';
    if (hasWarning) return 'warning';
    return 'healthy';
  }, [services]);

  return {
    services,
    isLoading,
    error,
    lastUpdate,
    refreshServices,
    getServiceById,
    getHealthyServices,
    getUnhealthyServices,
    getOverallStatus,
  };
};
