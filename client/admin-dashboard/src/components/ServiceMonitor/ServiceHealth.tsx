import React from 'react';
import { useServiceHealth } from '../../hooks/useServiceHealth';
import { ServiceList } from './ServiceList';
import { Card } from '../Common/Card';
import { StatusBadge } from '../Common/StatusBadge';
import { formatTimestamp } from '../../utils/helpers';

export const ServiceHealth: React.FC = () => {
  const {
    services,
    isLoading,
    error,
    lastUpdate,
    refreshServices,
    getHealthyServices,
    getUnhealthyServices,
    getOverallStatus,
  } = useServiceHealth();

  const healthyServices = getHealthyServices();
  const unhealthyServices = getUnhealthyServices();
  const overallStatus = getOverallStatus();

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{services.length}</div>
            <div className="text-sm text-gray-600">Total Services</div>
          </div>
        </Card>

        <Card>
          <div className="text-center">
            <div className="text-2xl font-bold text-success-600">{healthyServices.length}</div>
            <div className="text-sm text-gray-600">Healthy</div>
          </div>
        </Card>

        <Card>
          <div className="text-center">
            <div className="text-2xl font-bold text-danger-600">{unhealthyServices.length}</div>
            <div className="text-sm text-gray-600">Unhealthy</div>
          </div>
        </Card>

        <Card>
          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <StatusBadge status={overallStatus} />
            </div>
            <div className="text-sm text-gray-600">Overall Status</div>
          </div>
        </Card>
      </div>

      {/* Last Update Info */}
      {lastUpdate && (
        <div className="text-sm text-gray-600 text-center">
          Last updated: {formatTimestamp(lastUpdate)}
        </div>
      )}

      {/* Service List */}
      <ServiceList
        services={services}
        isLoading={isLoading}
        error={error}
        onRefresh={refreshServices}
      />

      {/* Unhealthy Services Alert */}
      {unhealthyServices.length > 0 && (
        <Card className="border-danger-200 bg-danger-50">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-danger-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-danger-800">
                {unhealthyServices.length} service{unhealthyServices.length !== 1 ? 's' : ''} {unhealthyServices.length === 1 ? 'is' : 'are'} unhealthy
              </h3>
              <div className="mt-2 text-sm text-danger-700">
                <ul className="list-disc pl-5 space-y-1">
                  {unhealthyServices.map((service) => (
                    <li key={service.id}>{service.name}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};
