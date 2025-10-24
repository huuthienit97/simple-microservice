import React, { useState } from 'react';
import { EndpointSelector } from './EndpointSelector';
import { RequestForm } from './RequestForm';
import { ResponseViewer } from './ResponseViewer';
import { Card } from '../Common/Card';
import { Button } from '../Common/Button';
import { apiService } from '../../services/api';
import { ApiRequest, ApiTestResult } from '../../types/api.types';
import { generateId } from '../../utils/helpers';

export const ApiTester: React.FC = () => {
  const [selectedEndpoint, setSelectedEndpoint] = useState<{
    method: string;
    url: string;
    description: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [testResult, setTestResult] = useState<ApiTestResult | null>(null);
  const [requestHistory, setRequestHistory] = useState<ApiTestResult[]>([]);

  const handleEndpointSelect = (endpoint: { method: string; url: string; description: string }) => {
    setSelectedEndpoint(endpoint);
    setTestResult(null);
  };

  const handleSendRequest = async (request: {
    method: string;
    url: string;
    headers: Record<string, string>;
    body?: string;
  }) => {
    setIsLoading(true);
    setTestResult(null);

    try {
      const apiRequest: ApiRequest = {
        id: generateId(),
        method: request.method as any,
        url: request.url,
        headers: request.headers,
        body: request.body,
        timestamp: new Date().toISOString(),
      };

      const result = await apiService.makeRequest(apiRequest);
      setTestResult(result);
      setRequestHistory(prev => [result, ...prev.slice(0, 9)]); // Keep last 10 requests
    } catch (error) {
      console.error('Request failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const clearHistory = () => {
    setRequestHistory([]);
  };

  return (
    <div className="space-y-6">
      {/* Endpoint Selector */}
      <Card title="Quick Endpoint Selection">
        <EndpointSelector onEndpointSelect={handleEndpointSelect} />
      </Card>

      {/* Request Form */}
      <RequestForm
        onSendRequest={handleSendRequest}
        isLoading={isLoading}
      />

      {/* Response Viewer */}
      <ResponseViewer
        response={testResult?.response || null}
        isLoading={isLoading}
      />

      {/* Request History */}
      {requestHistory.length > 0 && (
        <Card
          title="Request History"
          footer={
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">
                {requestHistory.length} request{requestHistory.length !== 1 ? 's' : ''}
              </span>
              <Button
                variant="secondary"
                size="sm"
                onClick={clearHistory}
              >
                Clear History
              </Button>
            </div>
          }
        >
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {requestHistory.map((result, index) => (
              <div
                key={result.request.id}
                className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
                onClick={() => setTestResult(result)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 text-xs font-medium rounded ${
                      result.request.method === 'GET' ? 'bg-success-100 text-success-800' :
                      result.request.method === 'POST' ? 'bg-primary-100 text-primary-800' :
                      result.request.method === 'PUT' ? 'bg-warning-100 text-warning-800' :
                      result.request.method === 'DELETE' ? 'bg-danger-100 text-danger-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {result.request.method}
                    </span>
                    <span className="text-sm font-mono text-gray-600 truncate max-w-xs">
                      {result.request.url}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`text-sm font-medium ${
                      result.success ? 'text-success-600' : 'text-danger-600'
                    }`}>
                      {result.response.status}
                    </span>
                    <span className="text-xs text-gray-500">
                      {result.response.responseTime}ms
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};
