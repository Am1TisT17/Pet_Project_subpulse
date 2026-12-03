package com.subpulse.dto.subscription;

import com.subpulse.entity.BillingCycle;
import com.subpulse.entity.SubscriptionStatus;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public record SubscriptionRequest(
    @NotBlank @Size(max = 120) String name,
    UUID categoryId,
    @Size(max = 255) String providerUrl,
    @NotNull @DecimalMin(value = "0.01") BigDecimal amount,
    @NotBlank @Pattern(regexp = "^[A-Za-z]{3}$", message = "must be a 3-letter currency code") String currency,
    @NotNull BillingCycle billingCycle,
    @NotNull LocalDate nextBillingDate,
    SubscriptionStatus status,
    @Min(0) @Max(30) Integer remindDaysBefore,
    String notes
) {}
