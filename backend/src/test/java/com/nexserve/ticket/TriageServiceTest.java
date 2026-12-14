package com.nexserve.ticket;

import com.nexserve.config.SlaProperties;
import com.nexserve.department.CategoryRoute;
import com.nexserve.department.CategoryRouteRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.time.Duration;
import java.time.Instant;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class TriageServiceTest {
    @Mock
    private CategoryRouteRepository categoryRouteRepository;

    private TriageService triageService;

    @BeforeEach
    void setUp() {
        triageService = new TriageService(categoryRouteRepository, new SlaProperties());
    }

    private void stubRoute(String category, TicketPriority defaultPriority) {
        CategoryRoute route = mock(CategoryRoute.class);
        when(route.getDefaultPriority()).thenReturn(defaultPriority);
        when(categoryRouteRepository.findByCategoryIgnoreCase(anyString())).thenReturn(Optional.of(route));
    }

    @Test
    void usesTheCategoryBaselineWhenNothingInTheTextStandsOut() {
        stubRoute("Library", TicketPriority.LOW);
        TicketPriority result = triageService.inferPriority(
                "Book request", "Please add a copy of this title to the catalogue.", "Library", null);
        assertThat(result).isEqualTo(TicketPriority.LOW);
    }

    @Test
    void raisesPriorityToCriticalOnSafetySignals() {
        stubRoute("Facilities", TicketPriority.MEDIUM);
        TicketPriority result = triageService.inferPriority(
                "Smell of gas near the lab", "There is a gas leak somewhere along the corridor.", "Facilities", null);
        assertThat(result).isEqualTo(TicketPriority.CRITICAL);
    }

    @Test
    void neverLowersPriorityBelowTheCategoryBaseline() {
        stubRoute("IT / Network", TicketPriority.CRITICAL);
        TicketPriority result = triageService.inferPriority(
                "Minor query about the network", "Just a question, no rush.", "IT / Network", null);
        assertThat(result).isEqualTo(TicketPriority.CRITICAL);
    }

    @Test
    void respectsAHigherPriorityRequestedByTheUser() {
        stubRoute("Other", TicketPriority.LOW);
        TicketPriority result = triageService.inferPriority(
                "Something odd", "Not sure what this is.", "Other", TicketPriority.HIGH);
        assertThat(result).isEqualTo(TicketPriority.HIGH);
    }

    @Test
    void ignoresAUserPriorityThatWouldUnderstateAnEmergency() {
        stubRoute("Facilities", TicketPriority.MEDIUM);
        TicketPriority result = triageService.inferPriority(
                "Small fire in the waste bin", "There is smoke coming from the bin.", "Facilities", TicketPriority.LOW);
        assertThat(result).isEqualTo(TicketPriority.CRITICAL);
    }

    @Test
    void slaDeadlinesFollowThePriorityWindows() {
        Instant now = Instant.parse("2026-01-01T00:00:00Z");
        assertThat(triageService.computeSlaDeadline(TicketPriority.CRITICAL, now)).isEqualTo(now.plus(Duration.ofHours(2)));
        assertThat(triageService.computeSlaDeadline(TicketPriority.HIGH, now)).isEqualTo(now.plus(Duration.ofHours(6)));
        assertThat(triageService.computeSlaDeadline(TicketPriority.MEDIUM, now)).isEqualTo(now.plus(Duration.ofHours(24)));
        assertThat(triageService.computeSlaDeadline(TicketPriority.LOW, now)).isEqualTo(now.plus(Duration.ofHours(72)));
    }
}
