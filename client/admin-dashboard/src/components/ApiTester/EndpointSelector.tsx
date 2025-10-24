import React, { useState } from 'react';
import { SERVICE_CONFIGS } from '../../utils/constants';
import { ServiceConfig } from '../../types/service.types';

interface EndpointSelectorProps {
  onEndpointSelect: (endpoint: { method: string; url: string; description: string }) => void;
}

export const EndpointSelector: React.FC<EndpointSelectorProps> = ({ onEndpointSelect }) => {
  const [selectedService, setSelectedService] = useState<ServiceConfig | null>(null);

  const handleServiceSelect = (service: ServiceConfig) => {
    setSelectedService(service);
  };

  const handleEndpointSelect = (endpoint: { method: string; path: string; description: string }) => {
    const fullUrl = `${selectedService?.url}${endpoint.path}`;
    onEndpointSelect({
      method: endpoint.method,
      url: fullUrl,
      description: endpoint.description,
    });
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-3">Select Service</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SERVICE_CONFIGS.map((service) => (
            <button
              key={service.id}
              onClick={() => handleServiceSelect(service)}
              className={`p-4 border rounded-lg text-left transition-colors ${
                selectedService?.id === service.id
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="font-medium text-gray-900">{service.name}</div>
              <div className="text-sm text-gray-600 mt-1">{service.description}</div>
              <div className="text-xs text-gray-500 mt-1">{service.url}</div>
            </button>
          ))}
        </div>
      </div>

      {selectedService && (
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-3">
            Available Endpoints - {selectedService.name}
          </h3>
          <div className="space-y-2">
            {selectedService.endpoints.map((endpoint, index) => (
              <button
                key={index}
                onClick={() => handleEndpointSelect(endpoint)}
                className="w-full p-3 border border-gray-200 rounded-lg text-left hover:border-gray-300 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 text-xs font-medium rounded ${
                        endpoint.method === 'GET' ? 'bg-success-100 text-success-800' :
                        endpoint.method === 'POST' ? 'bg-primary-100 text-primary-800' :
                        endpoint.method === 'PUT' ? 'bg-warning-100 text-warning-800' :
                        endpoint.method === 'DELETE' ? 'bg-danger-100 text-danger-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {endpoint.method}
                      </span>
                      <span className="font-mono text-sm text-gray-900">{endpoint.path}</span>
                    </div>
                    <div className="text-sm text-gray-600 mt-1">{endpoint.description}</div>
                  </div>
                  {endpoint.requiresAuth && (
                    <span className="text-xs text-warning-600 bg-warning-100 px-2 py-1 rounded">
                      Auth Required
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
