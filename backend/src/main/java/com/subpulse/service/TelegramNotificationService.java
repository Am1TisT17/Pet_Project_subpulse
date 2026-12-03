package com.subpulse.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.subpulse.config.TelegramProperties;
import com.subpulse.dto.notification.NotificationLogResponse;
import com.subpulse.dto.notification.TelegramLinkResponse;
import com.subpulse.entity.NotificationLog;
import com.subpulse.entity.Subscription;
import com.subpulse.entity.User;
import com.subpulse.exception.ResourceNotFoundException;
import com.subpulse.repository.NotificationLogRepository;
import com.subpulse.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;

import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class TelegramNotificationService {

    private static final Logger log = LoggerFactory.getLogger(TelegramNotificationService.class);
    private static final String REDIS_LINK_PREFIX = "tg:link:";
    private static final Duration LINK_TTL = Duration.ofMinutes(10);

    private final StringRedisTemplate redisTemplate;
    private final UserRepository userRepository;
    private final NotificationLogRepository notificationLogRepository;
    private final TelegramProperties telegramProperties;
    private final RestClient restClient;

    public TelegramNotificationService(
        StringRedisTemplate redisTemplate,
        UserRepository userRepository,
        NotificationLogRepository notificationLogRepository,
        TelegramProperties telegramProperties,
        RestClient restClient
    ) {
        this.redisTemplate = redisTemplate;
        this.userRepository = userRepository;
        this.notificationLogRepository = notificationLogRepository;
        this.telegramProperties = telegramProperties;
        this.restClient = restClient;
    }

    public boolean isBotConfigured() {
        String token = telegramProperties.botToken();
        return token != null && !token.isBlank();
    }

    public TelegramLinkResponse createLinkToken(UUID userId) {
        String code = UUID.randomUUID().toString().replace("-", "").substring(0, 16);
        redisTemplate.opsForValue().set(REDIS_LINK_PREFIX + code, userId.toString(), LINK_TTL);

        String botUsername = normalizeBotUsername(telegramProperties.botUsername());
        String linkUrl = botUsername.isBlank()
            ? ""
            : "https://t.me/" + botUsername + "?start=" + code;

        return new TelegramLinkResponse(code, botUsername, linkUrl, LINK_TTL.toSeconds());
    }

    @Transactional
    public void handleWebhook(String secretHeader, JsonNode update) {
        String expectedSecret = telegramProperties.webhookSecret();
        if (expectedSecret != null && !expectedSecret.isBlank() && !expectedSecret.equals(secretHeader)) {
            throw new IllegalArgumentException("Invalid Telegram webhook secret");
        }
        processUpdate(update);
    }

    @Transactional
    public void processUpdate(JsonNode update) {
        JsonNode message = update.path("message");
        if (message.isMissingNode()) {
            return;
        }

        String text = message.path("text").asText("").trim();
        long chatId = message.path("chat").path("id").asLong(0);
        if (chatId == 0 || !text.startsWith("/start")) {
            return;
        }

        String code = text.length() > 6 ? text.substring(6).trim() : "";
        if (code.isBlank()) {
            sendTelegramMessage(chatId, "Откройте ссылку привязки из настроек SubPulse, чтобы подключить уведомления.");
            return;
        }

        String userIdStr = redisTemplate.opsForValue().get(REDIS_LINK_PREFIX + code);
        if (userIdStr == null) {
            sendTelegramMessage(chatId, "Код привязки истёк или неверный. Сгенерируйте новый в SubPulse.");
            return;
        }

        User user = userRepository.findById(UUID.fromString(userIdStr))
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setTelegramChatId(chatId);
        userRepository.save(user);
        redisTemplate.delete(REDIS_LINK_PREFIX + code);

        sendTelegramMessage(chatId, "SubPulse подключён! Напоминания о списаниях будут приходить сюда.");
    }

    public void sendTestNotification(UUID userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (user.getTelegramChatId() == null) {
            throw new IllegalArgumentException("Telegram account is not linked yet");
        }
        sendTelegramMessage(
            user.getTelegramChatId(),
            "SubPulse: тестовое уведомление. Бот работает и готов напоминать о списаниях!"
        );
    }

    public JsonNode fetchUpdates(long offset) {
        String token = telegramProperties.botToken();
        if (token == null || token.isBlank()) {
            return null;
        }
        String url = "https://api.telegram.org/bot" + token + "/getUpdates?offset=" + offset + "&timeout=0";
        return restClient.get()
            .uri(url)
            .retrieve()
            .body(JsonNode.class);
    }

    @Transactional
    public void sendBillingReminder(Subscription subscription) {
        if (notificationLogRepository.existsBySubscriptionIdAndBillingDateAndChannel(
            subscription.getId(), subscription.getNextBillingDate(), "TELEGRAM"
        )) {
            return;
        }

        User user = subscription.getUser();
        Long chatId = user.getTelegramChatId();
        if (chatId == null) {
            return;
        }

        String text = String.format(
            "SubPulse Reminder: %s (%s %s) renews on %s.",
            subscription.getName(),
            subscription.getAmount(),
            subscription.getCurrency(),
            subscription.getNextBillingDate()
        );

        NotificationLog entry = new NotificationLog();
        entry.setUser(user);
        entry.setSubscription(subscription);
        entry.setChannel("TELEGRAM");
        entry.setBillingDate(subscription.getNextBillingDate());
        entry.setMessage(text);

        try {
            sendTelegramMessage(chatId, text);
            entry.setStatus("SENT");
        } catch (Exception ex) {
            entry.setStatus("FAILED");
            entry.setErrorDetail(ex.getMessage());
            log.warn("Telegram notification failed for subscription {}: {}", subscription.getId(), ex.getMessage());
        }

        notificationLogRepository.save(entry);
    }

    @Transactional(readOnly = true)
    public List<NotificationLogResponse> listUserNotifications(UUID userId) {
        return notificationLogRepository.findAllByUserIdOrderBySentAtDesc(userId).stream()
            .map(NotificationLogResponse::from)
            .toList();
    }

    private void sendTelegramMessage(long chatId, String text) {
        String token = telegramProperties.botToken();
        if (token == null || token.isBlank()) {
            throw new IllegalStateException("TELEGRAM_BOT_TOKEN is not configured");
        }

        String url = "https://api.telegram.org/bot" + token + "/sendMessage";
        restClient.post()
            .uri(url)
            .contentType(MediaType.APPLICATION_JSON)
            .body(Map.of("chat_id", chatId, "text", text))
            .retrieve()
            .toBodilessEntity();
    }

    private String normalizeBotUsername(String raw) {
        if (raw == null) {
            return "";
        }
        String cleaned = raw.trim();
        cleaned = cleaned.replaceFirst("^https?://", "");
        cleaned = cleaned.replaceFirst("^t\\.me/", "");
        if (cleaned.startsWith("@")) {
            cleaned = cleaned.substring(1);
        }
        if (cleaned.endsWith("/")) {
            cleaned = cleaned.substring(0, cleaned.length() - 1);
        }
        return cleaned;
    }
}
