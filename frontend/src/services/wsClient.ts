import { Client, type IMessage, type StompSubscription } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { queryClient } from '@/app/queryClient';

/**
 * Envelope the backend publishes on every STOMP destination.
 * `type` tells us which React Query caches are now stale.
 */
interface RealtimeEvent {
  type:
    | 'TICKET_CREATED'
    | 'TICKET_UPDATED'
    | 'TICKET_ASSIGNED'
    | 'TICKET_COMMENTED'
    | 'SLA_BREACHED'
    | 'NOTIFICATION';
  payload: Record<string, unknown>;
  at: string;
}

const WS_URL = import.meta.env.VITE_WS_URL as string;

let client: Client | null = null;
let subscriptions: StompSubscription[] = [];

function handleTicketEvent(event: RealtimeEvent) {
  queryClient.invalidateQueries({ queryKey: ['tickets'] });
  queryClient.invalidateQueries({ queryKey: ['analytics-summary'] });
  queryClient.invalidateQueries({ queryKey: ['analytics-status-breakdown'] });
  queryClient.invalidateQueries({ queryKey: ['analytics-trend'] });
  queryClient.invalidateQueries({ queryKey: ['analytics-department-load'] });

  const ticketId = event.payload?.id as string | undefined;
  if (ticketId) {
    queryClient.invalidateQueries({ queryKey: ['ticket', ticketId] });
  }
  if (event.type === 'TICKET_COMMENTED') {
    const commentTicketId = event.payload?.ticketId as string | undefined;
    if (commentTicketId) {
      queryClient.invalidateQueries({ queryKey: ['ticket-comments', commentTicketId] });
    }
  }
}

function handleMessage(message: IMessage) {
  try {
    const event = JSON.parse(message.body) as RealtimeEvent;
    if (event.type === 'NOTIFICATION') {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    } else {
      handleTicketEvent(event);
    }
  } catch {
    // Malformed frame — ignore rather than crash the socket handler.
  }
}

/**
 * Opens one STOMP-over-SockJS connection for the session and subscribes to
 * every channel the signed-in user can act on. Safe to call repeatedly —
 * an existing connection is torn down first.
 */
export function connectRealtime(token: string, departmentId?: string | null) {
  disconnectRealtime();

  client = new Client({
    webSocketFactory: () => new SockJS(WS_URL) as WebSocket,
    connectHeaders: { Authorization: `Bearer ${token}` },
    reconnectDelay: 5000,
    heartbeatIncoming: 10000,
    heartbeatOutgoing: 10000,
    onConnect: () => {
      subscriptions.push(client!.subscribe('/topic/tickets', handleMessage));
      subscriptions.push(client!.subscribe('/user/queue/notifications', handleMessage));
      if (departmentId) {
        subscriptions.push(
          client!.subscribe(`/topic/departments/${departmentId}`, handleMessage)
        );
      }
    },
    // Quiet by default; flip to console.log while debugging socket issues.
    onStompError: () => {},
    onWebSocketError: () => {},
  });

  client.activate();
}

export function disconnectRealtime() {
  subscriptions.forEach((sub) => {
    try {
      sub.unsubscribe();
    } catch {
      /* already gone */
    }
  });
  subscriptions = [];

  if (client) {
    client.deactivate();
    client = null;
  }
}
