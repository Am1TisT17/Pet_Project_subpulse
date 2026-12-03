package com.subpulse.scheduler;

import com.subpulse.service.CurrencyService;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class CurrencySyncScheduler {

    private final CurrencyService currencyService;

    public CurrencySyncScheduler(CurrencyService currencyService) {
        this.currencyService = currencyService;
    }

    @Scheduled(cron = "0 0 2 * * *")
    public void syncDailyRates() {
        currencyService.refreshRatesCache();
    }
}
