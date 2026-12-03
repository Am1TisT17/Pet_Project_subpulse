package com.subpulse.dto.notification;

public record TelegramLinkResponse(
    String code,
    String botUsername,
    String linkUrl,
    long expiresInSeconds
) {}
