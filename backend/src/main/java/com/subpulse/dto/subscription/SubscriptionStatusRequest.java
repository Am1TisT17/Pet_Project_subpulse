package com.subpulse.dto.subscription;

import com.subpulse.entity.SubscriptionStatus;
import jakarta.validation.constraints.NotNull;

public record SubscriptionStatusRequest(
    @NotNull SubscriptionStatus status
) {}
