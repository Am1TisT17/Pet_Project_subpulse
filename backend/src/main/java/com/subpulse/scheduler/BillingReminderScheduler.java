package com.subpulse.scheduler;

import com.subpulse.entity.Subscription;
import com.subpulse.repository.SubscriptionRepository;
import com.subpulse.service.TelegramNotificationService;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Component
public class BillingReminderScheduler {

    private final SubscriptionRepository subscriptionRepository;
    private final TelegramNotificationService telegramNotificationService;

    public BillingReminderScheduler(
        SubscriptionRepository subscriptionRepository,
        TelegramNotificationService telegramNotificationService
    ) {
        this.subscriptionRepository = subscriptionRepository;
        this.telegramNotificationService = telegramNotificationService;
    }

    @Scheduled(cron = "0 0 9 * * *")
    public void sendDailyReminders() {
        LocalDate today = LocalDate.now();
        List<Subscription> candidates = subscriptionRepository.findActiveDueForReminder(today, today.plusDays(30));

        for (Subscription sub : candidates) {
            long daysUntil = ChronoUnit.DAYS.between(today, sub.getNextBillingDate());
            if (daysUntil == sub.getRemindDaysBefore()) {
                telegramNotificationService.sendBillingReminder(sub);
            }
        }
    }
}
