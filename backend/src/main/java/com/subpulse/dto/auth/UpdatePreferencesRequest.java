package com.subpulse.dto.auth;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UpdatePreferencesRequest(
    @Pattern(regexp = "^[A-Za-z]{3}$", message = "must be a 3-letter currency code") String preferredCurrency,
    @Size(max = 64) String timezone
) {}
