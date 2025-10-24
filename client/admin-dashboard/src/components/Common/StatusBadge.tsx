import React from 'react';
import { getStatusColor, getStatusIcon } from '../../utils/helpers';

interface StatusBadgeProps {
  status: 'healthy' | 'warning' | 'error' | 'unknown';
  showIcon?: boolean;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  showIcon = true,
  className = '',
}) => {
  const statusColors = getStatusColor(status);
  const statusIcon = getStatusIcon(status);

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusColors} ${className}`}>
      {showIcon && (
        <span className="mr-1">{statusIcon}</span>
      )}
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};
