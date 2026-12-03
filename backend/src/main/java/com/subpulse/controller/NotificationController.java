package com.subpulse.controller;

import com.subpulse.dto.notification.NotificationLogResponse;
import com.subpulse.security.UserPrincipal;
import com.subpulse.service.TelegramNotificationService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/notifications")
public class NotificationController {

    private final TelegramNotificationService telegramNotificationService;

    public NotificationController(TelegramNotificationService telegramNotificationService) {
        this.telegramNotificationService = telegramNotificationService;
    }

    @GetMapping
    public List<NotificationLogResponse> list(@AuthenticationPrincipal UserPrincipal principal) {
        return telegramNotificationService.listUserNotifications(principal.userId());
    }
}
