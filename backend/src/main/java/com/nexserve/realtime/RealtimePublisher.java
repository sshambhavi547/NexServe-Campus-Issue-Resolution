package com.nexserve.realtime;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class RealtimePublisher {
    private static final Logger log = LoggerFactory.getLogger(RealtimePublisher.class);
    private final SimpMessagingTemplate messagingTemplate;

    public RealtimePublisher(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public void broadcastTicketEvent(String type, Object payload) {
        send("/topic/tickets", RealtimeEvent.of(type, payload));
    }

    public void sendToDepartment(UUID departmentId, String type, Object payload) {
        if (departmentId == null) return;
        send("/topic/departments/" + departmentId, RealtimeEvent.of(type, payload));
    }

    /**
     * Push straight to one user's /user/queue/notifications channel.
     * The key must be the STOMP Principal name. Our principal's username is the
     * email address, so that — not the UUID — is what we address here.
     */
    public void sendToUser(String username, String type, Object payload) {
        if (username == null || username.isBlank()) return;
        try {
            messagingTemplate.convertAndSendToUser(
                    username, "/queue/notifications", RealtimeEvent.of(type, payload));
        } catch (Exception ex) {
            log.warn("Failed to push realtime event to user {}", username, ex);
        }
    }

    private void send(String destination, RealtimeEvent event) {
        try {
            messagingTemplate.convertAndSend(destination, event);
        } catch (Exception ex) {
            log.warn("Failed to publish realtime event to {}", destination, ex);
        }
    }
}
