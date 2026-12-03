package com.subpulse.controller;

import com.subpulse.service.CurrencyService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/currencies")
public class CurrencyController {

    private final CurrencyService currencyService;

    public CurrencyController(CurrencyService currencyService) {
        this.currencyService = currencyService;
    }

    @GetMapping("/rates")
    public Map<String, Object> rates(@RequestParam(defaultValue = "USD") String base) {
        Map<String, BigDecimal> rates = currencyService.getRates(base);
        return Map.of(
            "base", base.trim().toUpperCase(),
            "rates", rates
        );
    }
}
