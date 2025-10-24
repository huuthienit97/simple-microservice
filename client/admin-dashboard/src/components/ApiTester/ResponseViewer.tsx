import React from 'react';
import { ApiResponse } from '../../types/api.types';
import { Card } from '../Common/Card';
import { formatResponseTime, formatTimestamp, formatJson } from '../../utils/helpers';

interface ResponseViewerProps {
  response: ApiResponse | null;
  isLoading: boolean;
}

export const ResponseViewer: React.FC<ResponseViewerProps> = ({ response, isLoading }) => {
  if (isLoading) {
    return (
      <Card title="Response">
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
          <span className="ml-2 text-gray-600">Sending request...</span>
        </div>
      </Card>
    );
  }

  if (!response) {
    return (
      <Card title="Response">
        <div className="text-center text-gray-500 py-8">
          <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p>No response yet. Send a request to see the response here.</p>
        </div>
      </Card>
    );
  }

  const getStatusColor = (status: number) => {
    if (status >= 200 && status < 300) return 'text-success-600';
    if (status >= 300 && status < 400) return 'text-warning-600';
    if (status >= 400) return 'text-danger-600';
    return 'text-gray-600';
  };

  return (
    <Card title="Response">
      <div className="space-y-4">
        {/* Status and Timing */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <div className="text-sm text-gray-600">Status</div>
            <div className={`text-lg font-semibold ${getStatusColor(response.status)}`}>
              {response.status} {response.statusText}
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-600">Response Time</div>
            <div className="text-lg font-semibold text-gray-900">
              {formatResponseTime(response.responseTime)}
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-600">Timestamp</div>
            <div className="text-lg font-semibold text-gray-900">
              {formatTimestamp(response.timestamp)}
            </div>
          </div>
        </div>

        {/* Headers */}
        <div>
          <div className="text-sm font-medium text-gray-700 mb-2">Response Headers</div>
          <div className="bg-gray-50 rounded-lg p-3 max-h-32 overflow-y-auto">
            <pre className="text-xs text-gray-600">
              {Object.entries(response.headers).map(([key, value]) => (
                <div key={key} className="flex">
                  <span className="font-medium text-gray-800">{key}:</span>
                  <span className="ml-2 text-gray-600">{value}</span>
                </div>
              ))}
            </pre>
          </div>
        </div>

        {/* Response Body */}
        <div>
          <div className="text-sm font-medium text-gray-700 mb-2">Response Body</div>
          <div className="bg-gray-900 rounded-lg p-4 max-h-96 overflow-y-auto">
            <pre className="text-sm text-gray-100">
              {formatJson(response.data)}
            </pre>
          </div>
        </div>

        {/* Copy Response Button */}
        <div className="flex justify-end">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              navigator.clipboard.writeText(formatJson(response.data));
            }}
          >
            Copy Response
          </Button>
        </div>
      </div>
    </Card>
  );
};
