package com.subpulse.service;

import com.subpulse.dto.analytics.AnalyticsSummaryResponse;
import com.subpulse.dto.analytics.CategoryAnalyticsItem;
import com.subpulse.dto.analytics.MonthlyTrendPoint;
import com.subpulse.entity.BillingCycle;
import com.subpulse.entity.Category;
import com.subpulse.entity.Subscription;
import com.subpulse.entity.SubscriptionStatus;
import com.subpulse.entity.User;
import com.subpulse.exception.ResourceNotFoundException;
import com.subpulse.repository.CategoryRepository;
import com.subpulse.repository.SubscriptionRepository;
import com.subpulse.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.TextStyle;
import java.util.*;

@Service
public class AnalyticsService {

    private static final BigDecimal WEEKS_PER_MONTH = new BigDecimal("4.3333");
    private static final BigDecimal MONTHS_PER_QUARTER = new BigDecimal("3");
    private static final BigDecimal MONTHS_PER_YEAR = new BigDecimal("12");

    private final SubscriptionRepository subscriptionRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final CurrencyService currencyService;

    public AnalyticsService(
        SubscriptionRepository subscriptionRepository,
        CategoryRepository categoryRepository,
        UserRepository userRepository,
        CurrencyService currencyService
    ) {
        this.subscriptionRepository = subscriptionRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
        this.currencyService = currencyService;
    }

    @Transactional(readOnly = true)
    public AnalyticsSummaryResponse getSummary(UUID userId, String requestedCurrency) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        String targetCurrency = resolveCurrency(requestedCurrency, user);

        List<Subscription> allSubs = subscriptionRepository.findAllByUserIdOrderByNextBillingDateAsc(userId);
        List<Subscription> activeSubs = allSubs.stream()
            .filter(s -> s.getStatus() == SubscriptionStatus.ACTIVE)
            .toList();

        long pausedCount = allSubs.stream()
            .filter(s -> s.getStatus() == SubscriptionStatus.PAUSED)
            .count();

        BigDecimal monthlyTotal = BigDecimal.ZERO;
        BigDecimal upcoming7DaysTotal = BigDecimal.ZERO;
        long upcoming7DaysCount = 0;

        LocalDate today = LocalDate.now();
        LocalDate weekAhead = today.plusDays(7);

        Map<String, BigDecimal> spendByCategoryName = new HashMap<>();

        for (Subscription sub : activeSubs) {
            BigDecimal convertedAmount = currencyService.convert(sub.getAmount(), sub.getCurrency(), targetCurrency);
            BigDecimal monthlyEquivalent = toMonthlyEquivalent(convertedAmount, sub.getBillingCycle());
            monthlyTotal = monthlyTotal.add(monthlyEquivalent);

            String catName = sub.getCategory() != null ? sub.getCategory().getName() : "Uncategorized";
            spendByCategoryName.merge(catName, monthlyEquivalent, BigDecimal::add);

            if (!sub.getNextBillingDate().isBefore(today) && !sub.getNextBillingDate().isAfter(weekAhead)) {
                upcoming7DaysTotal = upcoming7DaysTotal.add(convertedAmount);
                upcoming7DaysCount++;
            }
        }

        String topCategory = spendByCategoryName.entrySet().stream()
            .max(Map.Entry.comparingByValue())
            .map(Map.Entry::getKey)
            .orElse(null);

        BigDecimal roundedMonthly = monthlyTotal.setScale(2, RoundingMode.HALF_UP);
        BigDecimal yearlyTotal = roundedMonthly.multiply(MONTHS_PER_YEAR).setScale(2, RoundingMode.HALF_UP);

        return new AnalyticsSummaryResponse(
            targetCurrency,
            roundedMonthly,
            yearlyTotal,
            activeSubs.size(),
            pausedCount,
            upcoming7DaysTotal.setScale(2, RoundingMode.HALF_UP),
            upcoming7DaysCount,
            topCategory
        );
    }

    @Transactional(readOnly = true)
    public List<CategoryAnalyticsItem> getByCategory(UUID userId, String requestedCurrency) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        String targetCurrency = resolveCurrency(requestedCurrency, user);

        List<Category> categories = categoryRepository.findAllByUserIdOrderByNameAsc(userId);
        List<Subscription> activeSubs = subscriptionRepository.findAllByUserIdAndStatusOrderByNextBillingDateAsc(
            userId, SubscriptionStatus.ACTIVE
        );

        Map<UUID, BigDecimal> spendMap = new HashMap<>();
        Map<UUID, Long> countMap = new HashMap<>();
        BigDecimal uncategorizedSpend = BigDecimal.ZERO;
        long uncategorizedCount = 0;

        for (Subscription sub : activeSubs) {
            BigDecimal converted = currencyService.convert(sub.getAmount(), sub.getCurrency(), targetCurrency);
            BigDecimal monthly = toMonthlyEquivalent(converted, sub.getBillingCycle());
            if (sub.getCategory() != null) {
                UUID catId = sub.getCategory().getId();
                spendMap.merge(catId, monthly, BigDecimal::add);
                countMap.merge(catId, 1L, Long::sum);
            } else {
                uncategorizedSpend = uncategorizedSpend.add(monthly);
                uncategorizedCount++;
            }
        }

        List<CategoryAnalyticsItem> items = new ArrayList<>();
        for (Category cat : categories) {
            BigDecimal spend = spendMap.getOrDefault(cat.getId(), BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
            BigDecimal convertedLimit = cat.getMonthlyBudgetLimit() != null
                ? currencyService.convert(cat.getMonthlyBudgetLimit(), user.getPreferredCurrency(), targetCurrency)
                : null;

            Integer usagePercent = null;
            if (convertedLimit != null && convertedLimit.compareTo(BigDecimal.ZERO) > 0) {
                usagePercent = spend.multiply(BigDecimal.valueOf(100))
                    .divide(convertedLimit, 0, RoundingMode.HALF_UP)
                    .intValue();
            }

            items.add(new CategoryAnalyticsItem(
                cat.getId(),
                cat.getName(),
                cat.getColorHex(),
                cat.getIcon(),
                spend,
                convertedLimit,
                usagePercent,
                countMap.getOrDefault(cat.getId(), 0L)
            ));
        }

        if (uncategorizedCount > 0) {
            items.add(new CategoryAnalyticsItem(
                null,
                "Uncategorized",
                "#64748B",
                "circle-help",
                uncategorizedSpend.setScale(2, RoundingMode.HALF_UP),
                null,
                null,
                uncategorizedCount
            ));
        }

        items.sort(Comparator.comparing(CategoryAnalyticsItem::monthlySpend).reversed());
        return items;
    }

    @Transactional(readOnly = true)
    public List<MonthlyTrendPoint> getMonthlyTrend(UUID userId, int months, String requestedCurrency) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        String targetCurrency = resolveCurrency(requestedCurrency, user);

        int safeMonths = Math.max(1, Math.min(months, 12));
        List<Subscription> activeSubs = subscriptionRepository.findAllByUserIdAndStatusOrderByNextBillingDateAsc(
            userId, SubscriptionStatus.ACTIVE
        );

        YearMonth currentMonth = YearMonth.now();
        List<MonthlyTrendPoint> trend = new ArrayList<>();

        for (int i = safeMonths - 1; i >= 0; i--) {
            YearMonth ym = currentMonth.minusMonths(i);
            BigDecimal monthSum = BigDecimal.ZERO;

            for (Subscription sub : activeSubs) {
                int occurrences = countBillingOccurrencesInMonth(sub, ym);
                if (occurrences > 0) {
                    BigDecimal converted = currencyService.convert(sub.getAmount(), sub.getCurrency(), targetCurrency);
                    monthSum = monthSum.add(converted.multiply(BigDecimal.valueOf(occurrences)));
                }
            }

            String label = ym.getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH) + " " + ym.getYear();
            trend.add(new MonthlyTrendPoint(ym.toString(), label, monthSum.setScale(2, RoundingMode.HALF_UP)));
        }

        return trend;
    }

    private BigDecimal toMonthlyEquivalent(BigDecimal amount, BillingCycle cycle) {
        return switch (cycle) {
            case WEEKLY -> amount.multiply(WEEKS_PER_MONTH).setScale(2, RoundingMode.HALF_UP);
            case MONTHLY -> amount.setScale(2, RoundingMode.HALF_UP);
            case QUARTERLY -> amount.divide(MONTHS_PER_QUARTER, 2, RoundingMode.HALF_UP);
            case YEARLY -> amount.divide(MONTHS_PER_YEAR, 2, RoundingMode.HALF_UP);
        };
    }

    private int countBillingOccurrencesInMonth(Subscription sub, YearMonth targetMonth) {
        LocalDate anchor = sub.getNextBillingDate();
        LocalDate monthStart = targetMonth.atDay(1);
        LocalDate monthEnd = targetMonth.atEndOfMonth();

        return switch (sub.getBillingCycle()) {
            case MONTHLY -> 1;
            case WEEKLY -> {
                LocalDate cursor = anchor;
                while (cursor.isAfter(monthStart)) {
                    cursor = cursor.minusWeeks(1);
                }
                while (cursor.isBefore(monthStart)) {
                    cursor = cursor.plusWeeks(1);
                }
                int count = 0;
                while (!cursor.isAfter(monthEnd)) {
                    count++;
                    cursor = cursor.plusWeeks(1);
                }
                yield count;
            }
            case QUARTERLY -> {
                int monthDiff = (targetMonth.getYear() - anchor.getYear()) * 12
                    + (targetMonth.getMonthValue() - anchor.getMonthValue());
                yield Math.floorMod(monthDiff, 3) == 0 ? 1 : 0;
            }
            case YEARLY -> anchor.getMonthValue() == targetMonth.getMonthValue() ? 1 : 0;
        };
    }

    private String resolveCurrency(String requestedCurrency, User user) {
        if (requestedCurrency != null && !requestedCurrency.isBlank()) {
            return requestedCurrency.trim().toUpperCase();
        }
        return user.getPreferredCurrency();
    }
}
