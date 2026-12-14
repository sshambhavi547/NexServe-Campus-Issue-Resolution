import { useNavigate } from 'react-router-dom';
import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotifications } from '@/hooks/useNotifications';
import { NotificationItem } from './NotificationItem';
import type { AppNotification } from '@/services/notificationService';

interface NotificationPanelProps {
  onClose: () => void;
}

export function NotificationPanel({ onClose }: NotificationPanelProps) {
  const { data: notifications = [], isLoading } = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const navigate = useNavigate();

  function handleClick(notification: AppNotification) {
    if (!notification.isRead) markRead.mutate(notification.id);
    if (notification.ticketId) navigate(`/tickets/${notification.ticketId}`);
    onClose();
  }

  return (
    <div className="absolute right-0 top-10 z-40 w-80 rounded-lg border border-slate-100 dark:border-ink-700 bg-surface-card dark:bg-ink-800 p-2 shadow-card">
      <div className="flex items-center justify-between px-2 py-1.5">
        <span className="text-sm font-semibold text-ink-900 dark:text-slate-50">Notifications</span>
        <button
          onClick={() => markAllRead.mutate()}
          className="text-xs text-slate-400 hover:text-ink-900 dark:hover:text-slate-50"
        >
          Mark all read
        </button>
      </div>
      <div className="max-h-80 overflow-y-auto">
        {isLoading && <p className="px-3 py-4 text-sm text-slate-400">Loading…</p>}
        {!isLoading && notifications.length === 0 && (
          <p className="px-3 py-4 text-sm text-slate-400">You're all caught up.</p>
        )}
        {notifications.map((n) => (
          <NotificationItem key={n.id} notification={n} onClick={handleClick} />
        ))}
      </div>
    </div>
  );
}
