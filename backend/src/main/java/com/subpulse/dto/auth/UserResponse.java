package com.subpulse.dto.auth;

import com.subpulse.entity.User;

import java.util.UUID;

public record UserResponse(
    UUID id,
    String email,
    String fullName,
    String preferredCurrency,
    String timezone,
    boolean telegramLinked,
    boolean demo
) {
    public static UserResponse from(User user) {
        return new UserResponse(
            user.getId(),
            user.getEmail(),
            user.getFullName(),
            user.getPreferredCurrency(),
            user.getTimezone(),
            user.getTelegramChatId() != null,
            user.isDemo()
        );
    }
}
