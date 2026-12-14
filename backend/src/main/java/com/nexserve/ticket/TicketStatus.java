package com.nexserve.ticket;

import java.util.EnumSet;
import java.util.Set;

public enum TicketStatus {
    PENDING, ACKNOWLEDGED, IN_PROGRESS, ON_HOLD, ESCALATED, RESOLVED, CANCELLED;

    public boolean isTerminal() {
        return this == RESOLVED || this == CANCELLED;
    }

    public Set<TicketStatus> allowedTransitions() {
        return switch (this) {
            case PENDING -> EnumSet.of(ACKNOWLEDGED, IN_PROGRESS, ESCALATED, CANCELLED);
            case ACKNOWLEDGED -> EnumSet.of(IN_PROGRESS, ON_HOLD, ESCALATED, CANCELLED);
            case IN_PROGRESS -> EnumSet.of(ON_HOLD, ESCALATED, RESOLVED, CANCELLED);
            case ON_HOLD -> EnumSet.of(IN_PROGRESS, ESCALATED, CANCELLED);
            case ESCALATED -> EnumSet.of(IN_PROGRESS, ON_HOLD, RESOLVED, CANCELLED);
            case RESOLVED, CANCELLED -> EnumSet.noneOf(TicketStatus.class);
        };
    }
}
