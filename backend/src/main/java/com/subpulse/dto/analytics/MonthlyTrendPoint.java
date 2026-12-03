package com.subpulse.dto.analytics;

import java.math.BigDecimal;

public record MonthlyTrendPoint(
    String monthKey,
    String label,
    BigDecimal totalSpend
) {}
