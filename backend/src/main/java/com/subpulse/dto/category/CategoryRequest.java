package com.subpulse.dto.category;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record CategoryRequest(
    @NotBlank @Size(max = 80) String name,
    @Pattern(regexp = "^#[0-9A-Fa-f]{6}$", message = "must be a valid hex color like #10B981") String colorHex,
    @Size(max = 40) String icon,
    @DecimalMin(value = "0.00") BigDecimal monthlyBudgetLimit
) {}
