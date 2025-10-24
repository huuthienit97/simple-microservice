import React from 'react';
import { ServiceHealth } from '../../types/service.types';
import { Card } from '../Common/Card';
import { StatusBadge } from '../Common/StatusBadge';
import { formatResponseTime, formatTimestamp } from '../../utils/helpers';

interface ServiceCardProps {
  service: ServiceHealth;
  onClick?: () => void;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({ service, onClick }) => {
  return (
    <Card
      className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
        onClick ? 'hover:scale-105' : ''
      }`}
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{service.name}</h3>
          <p className="text-sm text-gray-600">{service.url}</p>
        </div>
        <StatusBadge status={service.status} />
      </div>

      <div className="space-y-2">
        {service.responseTime !== undefined && (
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Response Time:</span>
            <span className="font-medium">{formatResponseTime(service.responseTime)}</span>
          </div>
        )}

        {service.uptime !== undefined && (
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Uptime:</span>
            <span className="font-medium">{Math.floor(service.uptime / 3600)}h {Math.floor((service.uptime % 3600) / 60)}m</span>
          </div>
        )}

        {service.environment && (
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Environment:</span>
            <span className="font-medium capitalize">{service.environment}</span>
          </div>
        )}

        {service.version && (
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Version:</span>
            <span className="font-medium">{service.version}</span>
          </div>
        )}

        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Last Check:</span>
          <span className="font-medium">{formatTimestamp(service.lastCheck)}</span>
        </div>
      </div>

      {service.status === 'error' && (
        <div className="mt-4 p-3 bg-danger-50 border border-danger-200 rounded-lg">
          <p className="text-sm text-danger-700">
            Service is not responding. Please check the service status.
          </p>
        </div>
      )}
    </Card>
  );
};
