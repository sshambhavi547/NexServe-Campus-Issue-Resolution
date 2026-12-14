package com.nexserve.ticket;

import com.nexserve.department.CategoryRoute;
import com.nexserve.department.CategoryRouteRepository;
import com.nexserve.department.Department;
import com.nexserve.config.SlaProperties;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

@Service
public class TriageService {
    private static final List<String> CRITICAL_SIGNALS = List.of(
            "fire", "smoke", "gas leak", "electric shock", "short circuit", "injury",
            "flood", "no power", "power outage", "server down", "network down",
            "outage", "emergency", "unsafe", "exposed wire");

    private static final List<String> HIGH_SIGNALS = List.of(
            "urgent", "not working", "broken", "cannot access", "can't access",
            "down", "leak", "exam", "blocked", "stuck", "failure", "overheating");

    private static final List<String> LOW_SIGNALS = List.of(
            "suggestion", "request", "whenever", "no rush", "minor", "cosmetic",
            "feedback", "query", "question");

    private final CategoryRouteRepository categoryRouteRepository;
    private final SlaProperties slaProperties;

    public TriageService(CategoryRouteRepository categoryRouteRepository, SlaProperties slaProperties) {
        this.categoryRouteRepository = categoryRouteRepository;
        this.slaProperties = slaProperties;
    }

    public Optional<Department> routeToDepartment(String category) {
        return categoryRouteRepository.findByCategoryIgnoreCase(category).map(CategoryRoute::getDepartment);
    }

    public TicketPriority inferPriority(String title, String description, String category,
                                        TicketPriority requested) {
        TicketPriority baseline = categoryRouteRepository.findByCategoryIgnoreCase(category)
                .map(CategoryRoute::getDefaultPriority)
                .orElse(TicketPriority.MEDIUM);

        String text = ((title == null ? "" : title) + " " + (description == null ? "" : description))
                .toLowerCase(Locale.ROOT);

        TicketPriority signalled;
        if (containsAny(text, CRITICAL_SIGNALS)) {
            signalled = TicketPriority.CRITICAL;
        } else if (containsAny(text, HIGH_SIGNALS)) {
            signalled = TicketPriority.HIGH;
        } else if (containsAny(text, LOW_SIGNALS)) {
            signalled = TicketPriority.LOW;
        } else {
            signalled = baseline;
        }

        TicketPriority result = max(baseline, signalled);
        return requested == null ? result : max(result, requested);
    }

    public Instant computeSlaDeadline(TicketPriority priority, Instant from) {
        return from.plus(Duration.ofHours(slaProperties.hoursFor(priority)));
    }

    public int slaHoursFor(TicketPriority priority) {
        return slaProperties.hoursFor(priority);
    }

    private static boolean containsAny(String text, List<String> needles) {
        return needles.stream().anyMatch(text::contains);
    }

    private static TicketPriority max(TicketPriority a, TicketPriority b) {
        return a.weight() >= b.weight() ? a : b;
    }
}
