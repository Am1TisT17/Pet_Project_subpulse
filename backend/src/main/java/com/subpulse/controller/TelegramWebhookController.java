package com.subpulse.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.subpulse.dto.notification.TelegramLinkResponse;
import com.subpulse.security.UserPrincipal;
import com.subpulse.service.TelegramNotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/integrations/telegram")
public class TelegramWebhookController {

    private final TelegramNotificationService telegramNotificationService;

    public TelegramWebhookController(TelegramNotificationService telegramNotificationService) {
        this.telegramNotificationService = telegramNotificationService;
    }

    @PostMapping("/link-token")
    public TelegramLinkResponse createLinkToken(@AuthenticationPrincipal UserPrincipal principal) {
        return telegramNotificationService.createLinkToken(principal.userId());
    }

    @PostMapping("/test")
    public ResponseEntity<Void> sendTest(@AuthenticationPrincipal UserPrincipal principal) {
        telegramNotificationService.sendTestNotification(principal.userId());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/webhook")
    public ResponseEntity<Void> webhook(
        @RequestHeader(value = "X-Telegram-Bot-Api-Secret-Token", required = false) String secretToken,
        @RequestBody JsonNode update
    ) {
        telegramNotificationService.handleWebhook(secretToken, update);
        return ResponseEntity.ok().build();
    }
}
