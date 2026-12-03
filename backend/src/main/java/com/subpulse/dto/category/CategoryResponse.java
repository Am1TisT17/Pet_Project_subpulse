package com.subpulse.dto.category;

import com.subpulse.entity.Category;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record CategoryResponse(
    UUID id,
    String name,
    String colorHex,
    String icon,
    BigDecimal monthlyBudgetLimit,
    Instant createdAt
) {
    public static CategoryResponse from(Category category) {
        return new CategoryResponse(
            category.getId(),
            category.getName(),
            category.getColorHex(),
            category.getIcon(),
            category.getMonthlyBudgetLimit(),
            category.getCreatedAt()
        );
    }
}
