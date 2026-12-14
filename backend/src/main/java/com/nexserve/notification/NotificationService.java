package com.nexserve.notification;

import com.nexserve.common.ApiException;
import com.nexserve.realtime.RealtimeEvent;
import com.nexserve.realtime.RealtimePublisher;
import com.nexserve.ticket.Ticket;
import com.nexserve.user.User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class NotificationService {
    private final NotificationRepository notificationRepository;
    private final RealtimePublisher realtimePublisher;

    public NotificationService(NotificationRepository notificationRepository,
                               RealtimePublisher realtimePublisher) {
        this.notificationRepository = notificationRepository;
        this.realtimePublisher = realtimePublisher;
    }

    @Transactional
    public void notifyUser(User recipient, Ticket ticket, NotificationType type, String message) {
        if (recipient == null) return;
        Notification saved = notificationRepository.save(new Notification(recipient, ticket, type, message));
        realtimePublisher.sendToUser(
                recipient.getEmail(), RealtimeEvent.NOTIFICATION, NotificationDtos.NotificationView.from(saved));
    }

    @Transactional(readOnly = true)
    public List<NotificationDtos.NotificationView> listForUser(UUID userId) {
        return notificationRepository.findTop50ByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(NotificationDtos.NotificationView::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public long unreadCount(UUID userId) {
        return notificationRepository.countByUserIdAndReadFalse(userId);
    }

    @Transactional
    public void markRead(UUID notificationId, UUID userId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> ApiException.notFound("Notification"));
        if (!notification.getUser().getId().equals(userId)) {
            throw ApiException.forbidden("That notification belongs to another user");
        }
        notification.markRead();
    }

    @Transactional
    public void markAllRead(UUID userId) {
        notificationRepository.markAllRead(userId);
    }
}
