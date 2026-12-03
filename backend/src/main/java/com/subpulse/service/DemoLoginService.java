package com.subpulse.service;

import com.subpulse.dto.auth.UserResponse;
import com.subpulse.entity.BillingCycle;
import com.subpulse.entity.Category;
import com.subpulse.entity.Subscription;
import com.subpulse.entity.SubscriptionStatus;
import com.subpulse.entity.User;
import com.subpulse.repository.CategoryRepository;
import com.subpulse.repository.SubscriptionRepository;
import com.subpulse.repository.UserRepository;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class DemoLoginService {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthService authService;

    public DemoLoginService(
        UserRepository userRepository,
        CategoryRepository categoryRepository,
        SubscriptionRepository subscriptionRepository,
        PasswordEncoder passwordEncoder,
        AuthService authService
    ) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.passwordEncoder = passwordEncoder;
        this.authService = authService;
    }

    /**
     * Provisions an isolated ephemeral demo account populated with realistic multi-currency
     * subscriptions so recruiters can explore the dashboard in one click without collisions.
     */
    @Transactional
    public UserResponse loginAsDemo(HttpServletResponse response) {
        String suffix = UUID.randomUUID().toString().substring(0, 8);
        User demoUser = new User();
        demoUser.setEmail("demo-" + suffix + "@subpulse.demo");
        demoUser.setPasswordHash(passwordEncoder.encode(UUID.randomUUID().toString()));
        demoUser.setFullName("Alexey (Demo)");
        demoUser.setPreferredCurrency("USD");
        demoUser.setTimezone("Asia/Almaty");
        demoUser.setDemo(true);
        demoUser = userRepository.save(demoUser);

        Category entertainment = saveCategory(demoUser, "Streaming", "#EC4899", "film", new BigDecimal("45.00"));
        Category aiCloud = saveCategory(demoUser, "AI & Servers", "#6366F1", "cpu", new BigDecimal("90.00"));
        Category music = saveCategory(demoUser, "Music", "#10B981", "music", new BigDecimal("20.00"));
        Category fitness = saveCategory(demoUser, "Fitness", "#F59E0B", "dumbbell", new BigDecimal("70.00"));
        Category productivity = saveCategory(demoUser, "Productivity", "#3B82F6", "layers", new BigDecimal("35.00"));

        LocalDate today = LocalDate.now();
        List<Subscription> sampleSubs = List.of(
            buildSub(demoUser, entertainment, "Netflix 4K", "https://netflix.com", new BigDecimal("15.49"), "USD", BillingCycle.MONTHLY, today.plusDays(2), SubscriptionStatus.ACTIVE),
            buildSub(demoUser, aiCloud, "ChatGPT Plus", "https://chatgpt.com", new BigDecimal("20.00"), "USD", BillingCycle.MONTHLY, today.plusDays(5), SubscriptionStatus.ACTIVE),
            buildSub(demoUser, aiCloud, "Hetzner Cloud VPS", "https://hetzner.com", new BigDecimal("14.90"), "EUR", BillingCycle.MONTHLY, today.plusDays(1), SubscriptionStatus.ACTIVE),
            buildSub(demoUser, music, "Spotify Duo", "https://spotify.com", new BigDecimal("12.99"), "USD", BillingCycle.MONTHLY, today.plusDays(9), SubscriptionStatus.ACTIVE),
            buildSub(demoUser, entertainment, "Яндекс Плюс", "https://plus.yandex.ru", new BigDecimal("399.00"), "RUB", BillingCycle.MONTHLY, today.plusDays(4), SubscriptionStatus.ACTIVE),
            buildSub(demoUser, fitness, "Invictus Fitness", "https://invictus.kz", new BigDecimal("25000.00"), "KZT", BillingCycle.MONTHLY, today.plusDays(12), SubscriptionStatus.ACTIVE),
            buildSub(demoUser, productivity, "JetBrains All Products", "https://jetbrains.com", new BigDecimal("289.00"), "USD", BillingCycle.YEARLY, today.plusMonths(4), SubscriptionStatus.ACTIVE)
        );
        subscriptionRepository.saveAll(sampleSubs);

        authService.issueTokensForUser(demoUser, response);
        return UserResponse.from(demoUser);
    }

    private Category saveCategory(User user, String name, String color, String icon, BigDecimal limit) {
        Category c = new Category();
        c.setUser(user);
        c.setName(name);
        c.setColorHex(color);
        c.setIcon(icon);
        c.setMonthlyBudgetLimit(limit);
        return categoryRepository.save(c);
    }

    private Subscription buildSub(
        User user,
        Category category,
        String name,
        String url,
        BigDecimal amount,
        String currency,
        BillingCycle cycle,
        LocalDate nextBillingDate,
        SubscriptionStatus status
    ) {
        Subscription sub = new Subscription();
        sub.setUser(user);
        sub.setCategory(category);
        sub.setName(name);
        sub.setProviderUrl(url);
        sub.setAmount(amount);
        sub.setCurrency(currency);
        sub.setBillingCycle(cycle);
        sub.setNextBillingDate(nextBillingDate);
        sub.setStatus(status);
        sub.setRemindDaysBefore(2);
        return sub;
    }
}
