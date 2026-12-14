package com.nexserve.ticket;

import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.assertThat;

class TicketStatusTest {
    @Test
    void terminalStatesAllowNoFurtherTransitions() {
        assertThat(TicketStatus.RESOLVED.isTerminal()).isTrue();
        assertThat(TicketStatus.CANCELLED.isTerminal()).isTrue();
        assertThat(TicketStatus.RESOLVED.allowedTransitions()).isEmpty();
        assertThat(TicketStatus.CANCELLED.allowedTransitions()).isEmpty();
    }

    @Test
    void aPendingTicketCannotJumpStraightToResolved() {
        assertThat(TicketStatus.PENDING.allowedTransitions()).doesNotContain(TicketStatus.RESOLVED);
    }

    @Test
    void workInProgressCanBeResolvedOrPutOnHold() {
        assertThat(TicketStatus.IN_PROGRESS.allowedTransitions())
                .contains(TicketStatus.RESOLVED, TicketStatus.ON_HOLD, TicketStatus.ESCALATED);
    }

    @Test
    void anOnHoldTicketMustGoBackThroughInProgressBeforeResolution() {
        assertThat(TicketStatus.ON_HOLD.allowedTransitions())
                .doesNotContain(TicketStatus.RESOLVED)
                .contains(TicketStatus.IN_PROGRESS);
    }
}
