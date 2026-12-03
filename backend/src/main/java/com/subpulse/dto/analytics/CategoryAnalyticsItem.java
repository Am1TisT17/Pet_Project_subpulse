package com.subpulse.dto.analytics;

import java.math.BigDecimal;
import java.util.UUID;

public record CategoryAnalyticsItem(
    UUID categoryId,
    String categoryName,
    String colorHex,
    String icon,
    BigDecimal monthlySpend,
    BigDecimal monthlyBudgetLimit,
    Integer budgetUsagePercent,
    long subscriptionCount
) {}
