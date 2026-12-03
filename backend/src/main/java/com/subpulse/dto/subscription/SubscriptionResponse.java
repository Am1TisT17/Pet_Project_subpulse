package com.subpulse.dto.subscription;

import com.subpulse.entity.BillingCycle;
import com.subpulse.entity.Category;
import com.subpulse.entity.Subscription;
import com.subpulse.entity.SubscriptionStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record SubscriptionResponse(
    UUID id,
    UUID categoryId,
    String categoryName,
    String categoryColor,
    String name,
    String providerUrl,
    BigDecimal amount,
    String currency,
    BillingCycle billingCycle,
    LocalDate nextBillingDate,
    SubscriptionStatus status,
    int remindDaysBefore,
    String notes,
    Instant createdAt,
    Instant updatedAt
) {
    public static SubscriptionResponse from(Subscription sub) {
        Category cat = sub.getCategory();
        return new SubscriptionResponse(
            sub.getId(),
            cat != null ? cat.getId() : null,
            cat != null ? cat.getName() : null,
            cat != null ? cat.getColorHex() : null,
            sub.getName(),
            sub.getProviderUrl(),
            sub.getAmount(),
            sub.getCurrency(),
            sub.getBillingCycle(),
            sub.getNextBillingDate(),
            sub.getStatus(),
            sub.getRemindDaysBefore(),
            sub.getNotes(),
            sub.getCreatedAt(),
            sub.getUpdatedAt()
        );
    }
}
