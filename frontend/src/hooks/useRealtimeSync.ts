import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { getAccessToken } from '@/utils/tokenStorage';
import { connectRealtime, disconnectRealtime } from '@/services/wsClient';

/**
 * Opens the live WebSocket connection for as long as the user is signed in.
 * The connection carries ticket and notification events that keep every
 * dashboard's React Query cache fresh without polling.
 */
export function useRealtimeSync() {
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      disconnectRealtime();
      return;
    }
    const token = getAccessToken();
    if (!token) return;

    connectRealtime(token, user?.departmentId ?? null);
    return () => disconnectRealtime();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user?.id]);
}
