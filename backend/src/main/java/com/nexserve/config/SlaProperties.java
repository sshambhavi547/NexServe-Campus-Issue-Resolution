package com.nexserve.config;

import com.nexserve.ticket.TicketPriority;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "nexserve.sla")
public class SlaProperties {
    private int criticalHours = 2;
    private int highHours = 6;
    private int mediumHours = 24;
    private int lowHours = 72;

    public int hoursFor(TicketPriority priority) {
        return switch (priority) {
            case CRITICAL -> criticalHours;
            case HIGH -> highHours;
            case MEDIUM -> mediumHours;
            case LOW -> lowHours;
        };
    }

    public int getCriticalHours() { return criticalHours; }
    public void setCriticalHours(int criticalHours) { this.criticalHours = criticalHours; }
    public int getHighHours() { return highHours; }
    public void setHighHours(int highHours) { this.highHours = highHours; }
    public int getMediumHours() { return mediumHours; }
    public void setMediumHours(int mediumHours) { this.mediumHours = mediumHours; }
    public int getLowHours() { return lowHours; }
    public void setLowHours(int lowHours) { this.lowHours = lowHours; }
}
