package com.subpulse.security;

import java.util.UUID;

public record UserPrincipal(
    UUID userId,
    String email,
    boolean demo
) {}
