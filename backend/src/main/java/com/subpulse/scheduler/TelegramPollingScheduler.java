package com.subpulse.scheduler;

import com.fasterxml.jackson.databind.JsonNode;
import com.subpulse.service.TelegramNotificationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.concurrent.atomic.AtomicLong;

@Component
public class TelegramPollingScheduler {

    private static final Logger log = LoggerFactory.getLogger(TelegramPollingScheduler.class);

    private final TelegramNotificationService telegramNotificationService;
    private final AtomicLong offset = new AtomicLong(0);

    public TelegramPollingScheduler(TelegramNotificationService telegramNotificationService) {
        this.telegramNotificationService = telegramNotificationService;
    }

    @Scheduled(fixedDelay = 3000)
    public void pollUpdates() {
        if (!telegramNotificationService.isBotConfigured()) {
            return;
        }

        try {
            JsonNode response = telegramNotificationService.fetchUpdates(offset.get());
            if (response == null || !response.path("ok").asBoolean(false)) {
                return;
            }

            for (JsonNode update : response.path("result")) {
                long updateId = update.path("update_id").asLong(0);
                try {
                    telegramNotificationService.processUpdate(update);
                } catch (Exception ex) {
                    log.warn("Failed to process Telegram update {}: {}", updateId, ex.getMessage());
                } finally {
                    offset.updateAndGet(prev -> Math.max(prev, updateId + 1));
                }
            }
        } catch (Exception ex) {
            log.debug("Telegram polling skipped: {}", ex.getMessage());
        }
    }
}
