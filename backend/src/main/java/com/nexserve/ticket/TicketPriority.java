package com.nexserve.ticket;

public enum TicketPriority {
    LOW, MEDIUM, HIGH, CRITICAL;

    public int weight() {
        return switch (this) {
            case CRITICAL -> 4;
            case HIGH -> 3;
            case MEDIUM -> 2;
            case LOW -> 1;
        };
    }
}
