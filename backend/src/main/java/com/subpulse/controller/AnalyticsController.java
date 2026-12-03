package com.subpulse.controller;

import com.subpulse.dto.analytics.AnalyticsSummaryResponse;
import com.subpulse.dto.analytics.CategoryAnalyticsItem;
import com.subpulse.dto.analytics.MonthlyTrendPoint;
import com.subpulse.security.UserPrincipal;
import com.subpulse.service.AnalyticsService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/summary")
    public AnalyticsSummaryResponse summary(
        @AuthenticationPrincipal UserPrincipal principal,
        @RequestParam(required = false) String currency
    ) {
        return analyticsService.getSummary(principal.userId(), currency);
    }

    @GetMapping("/by-category")
    public List<CategoryAnalyticsItem> byCategory(
        @AuthenticationPrincipal UserPrincipal principal,
        @RequestParam(required = false) String currency
    ) {
        return analyticsService.getByCategory(principal.userId(), currency);
    }

    @GetMapping("/monthly-trend")
    public List<MonthlyTrendPoint> monthlyTrend(
        @AuthenticationPrincipal UserPrincipal principal,
        @RequestParam(defaultValue = "6") int months,
        @RequestParam(required = false) String currency
    ) {
        return analyticsService.getMonthlyTrend(principal.userId(), months, currency);
    }
}
