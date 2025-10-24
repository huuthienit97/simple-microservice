import { useEffect, useRef, useCallback } from 'react';

interface UsePollingOptions {
  interval: number;
  enabled: boolean;
  onPoll: () => void | Promise<void>;
}

export const usePolling = ({ interval, enabled, onPoll }: UsePollingOptions) => {
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const isPollingRef = useRef(false);

  const startPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    if (enabled && !isPollingRef.current) {
      isPollingRef.current = true;
      intervalRef.current = setInterval(async () => {
        try {
          await onPoll();
        } catch (error) {
          console.error('Polling error:', error);
        }
      }, interval);
    }
  }, [enabled, interval, onPoll]);

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    isPollingRef.current = false;
  }, []);

  useEffect(() => {
    if (enabled) {
      startPolling();
    } else {
      stopPolling();
    }

    return () => {
      stopPolling();
    };
  }, [enabled, startPolling, stopPolling]);

  return {
    startPolling,
    stopPolling,
    isPolling: isPollingRef.current,
  };
};
