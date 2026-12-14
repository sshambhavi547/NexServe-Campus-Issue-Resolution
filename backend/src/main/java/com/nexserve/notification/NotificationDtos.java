package com.nexserve.notification;

import java.time.Instant;

public final class NotificationDtos {
    private NotificationDtos() {}

    public record NotificationView(
            String id, String ticketId, NotificationType type, String message,
            boolean isRead, Instant createdAt
    ) {
        public static NotificationView from(Notification n) {
            return new NotificationView(
                    n.getId().toString(), n.getTicket() == null ? null : n.getTicket().getId().toString(),
                    n.getType(), n.getMessage(), n.isRead(), n.getCreatedAt());
        }
    }
}
