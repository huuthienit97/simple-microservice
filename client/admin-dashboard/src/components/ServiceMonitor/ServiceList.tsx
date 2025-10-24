import React from 'react';
import { ServiceCard } from './ServiceCard';
import { ServiceHealth } from '../../types/service.types';
import { Loading } from '../Common/Loading';
import { Button } from '../Common/Button';

interface ServiceListProps {
  services: ServiceHealth[];
  isLoading: boolean;
  error: string | null;
  onRefresh: () => void;
  onServiceClick?: (service: ServiceHealth) => void;
}

export const ServiceList: React.FC<ServiceListProps> = ({
  services,
  isLoading,
  error,
  onRefresh,
  onServiceClick,
}) => {
  if (isLoading && services.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loading size="lg" text="Loading services..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <div className="text-danger-600 mb-4">
          <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to load services</h3>
        <p className="text-gray-600 mb-4">{error}</p>
        <Button onClick={onRefresh} variant="primary">
          Try Again
        </Button>
      </div>
    );
  }

  if (services.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-gray-400 mb-4">
          <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No services found</h3>
        <p className="text-gray-600 mb-4">No services are currently configured.</p>
        <Button onClick={onRefresh} variant="primary">
          Refresh
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-gray-900">
          Services ({services.length})
        </h2>
        <Button
          onClick={onRefresh}
          variant="secondary"
          size="sm"
          isLoading={isLoading}
        >
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((service) => (
          <ServiceCard
            key={service.id}
            service={service}
            onClick={onServiceClick ? () => onServiceClick(service) : undefined}
          />
        ))}
      </div>
    </div>
  );
};
