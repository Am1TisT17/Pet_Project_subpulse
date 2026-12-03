package com.subpulse.dto.notification;

import com.subpulse.entity.NotificationLog;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record NotificationLogResponse(
    UUID id,
    UUID subscriptionId,
    String subscriptionName,
    String channel,
    LocalDate billingDate,
    String status,
    String message,
    Instant sentAt
) {
    public static NotificationLogResponse from(NotificationLog log) {
        return new NotificationLogResponse(
            log.getId(),
            log.getSubscription().getId(),
            log.getSubscription().getName(),
            log.getChannel(),
            log.getBillingDate(),
            log.getStatus(),
            log.getMessage(),
            log.getSentAt()
        );
    }
}
