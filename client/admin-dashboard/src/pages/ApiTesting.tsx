import React from 'react';
import { ApiTester } from '../components/ApiTester/ApiTester';

export const ApiTesting: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">API Testing</h1>
        <p className="mt-1 text-sm text-gray-600">
          Test your microservices APIs with custom requests
        </p>
      </div>

      <ApiTester />
    </div>
  );
};
