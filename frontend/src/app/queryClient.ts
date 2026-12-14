import { QueryClient } from '@tanstack/react-query';

// Shared across the app (and imported by wsClient.ts) so a realtime event
// can invalidate the same cache the UI reads from.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
