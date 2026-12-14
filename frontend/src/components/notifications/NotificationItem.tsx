import { formatRelativeTime } from '@/utils/formatters';
import type { AppNotification } from '@/services/notificationService';
import clsx from 'clsx';

interface NotificationItemProps {
  notification: AppNotification;
  onClick: (notification: AppNotification) => void;
}

export function NotificationItem({ notification, onClick }: NotificationItemProps) {
  return (
    <button
      onClick={() => onClick(notification)}
      className={clsx(
        'flex w-full flex-col items-start gap-0.5 rounded px-3 py-2 text-left text-sm hover:bg-slate-50 dark:hover:bg-ink-800',
        !notification.isRead && 'bg-signal-50/60 dark:bg-signal-950/30'
      )}
    >
      <span className="text-ink-900 dark:text-slate-50">{notification.message}</span>
      <span className="text-xs text-slate-400">{formatRelativeTime(notification.createdAt)}</span>
    </button>
  );
}
