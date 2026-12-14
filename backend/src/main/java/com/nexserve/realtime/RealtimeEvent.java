package com.nexserve.realtime;

import java.time.Instant;

public record RealtimeEvent(String type, Object payload, Instant at) {
    public static RealtimeEvent of(String type, Object payload) {
        return new RealtimeEvent(type, payload, Instant.now());
    }

    public static final String TICKET_CREATED = "TICKET_CREATED";
    public static final String TICKET_UPDATED = "TICKET_UPDATED";
    public static final String TICKET_ASSIGNED = "TICKET_ASSIGNED";
    public static final String TICKET_COMMENTED = "TICKET_COMMENTED";
    public static final String SLA_BREACHED = "SLA_BREACHED";
    public static final String NOTIFICATION = "NOTIFICATION";
}
