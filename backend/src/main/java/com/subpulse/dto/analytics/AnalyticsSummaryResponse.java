package com.subpulse.dto.analytics;

import java.math.BigDecimal;

public record AnalyticsSummaryResponse(
    String currency,
    BigDecimal monthlyTotal,
    BigDecimal yearlyTotal,
    long activeCount,
    long pausedCount,
    BigDecimal upcoming7DaysTotal,
    long upcoming7DaysCount,
    String mostExpensiveCategory
) {}
