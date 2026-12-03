package com.subpulse.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class CurrencyService {

    private static final Logger log = LoggerFactory.getLogger(CurrencyService.class);
    private static final String REDIS_FX_KEY = "fx:rates:USD";
    private static final Duration CACHE_TTL = Duration.ofHours(24);
    private static final String FX_API_URL = "https://open.er-api.com/v6/latest/USD";

    private static final Map<String, BigDecimal> FALLBACK_USD_RATES = Map.of(
        "USD", BigDecimal.ONE,
        "EUR", new BigDecimal("0.92"),
        "KZT", new BigDecimal("495.00"),
        "RUB", new BigDecimal("95.00"),
        "GBP", new BigDecimal("0.79")
    );

    private final StringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;
    private final RestClient restClient;

    public CurrencyService(
        StringRedisTemplate redisTemplate,
        ObjectMapper objectMapper,
        RestClient restClient
    ) {
        this.redisTemplate = redisTemplate;
        this.objectMapper = objectMapper;
        this.restClient = restClient;
    }

    public Map<String, BigDecimal> getRates(String baseCurrency) {
        String base = normalizeCurrency(baseCurrency);
        Map<String, BigDecimal> usdRates = loadUsdRates();
        BigDecimal baseRateInUsd = usdRates.getOrDefault(base, FALLBACK_USD_RATES.getOrDefault(base, BigDecimal.ONE));

        Map<String, BigDecimal> result = new LinkedHashMap<>();
        for (String code : FALLBACK_USD_RATES.keySet()) {
            BigDecimal targetInUsd = usdRates.getOrDefault(code, FALLBACK_USD_RATES.get(code));
            result.put(code, targetInUsd.divide(baseRateInUsd, 6, RoundingMode.HALF_UP));
        }
        return result;
    }

    public BigDecimal convert(BigDecimal amount, String fromCurrency, String toCurrency) {
        if (amount == null) {
            return BigDecimal.ZERO;
        }
        String from = normalizeCurrency(fromCurrency);
        String to = normalizeCurrency(toCurrency);
        if (from.equals(to)) {
            return amount.setScale(2, RoundingMode.HALF_UP);
        }

        Map<String, BigDecimal> usdRates = loadUsdRates();
        BigDecimal fromRate = usdRates.getOrDefault(from, FALLBACK_USD_RATES.getOrDefault(from, BigDecimal.ONE));
        BigDecimal toRate = usdRates.getOrDefault(to, FALLBACK_USD_RATES.getOrDefault(to, BigDecimal.ONE));

        return amount
            .divide(fromRate, MathContext.DECIMAL64)
            .multiply(toRate, MathContext.DECIMAL64)
            .setScale(2, RoundingMode.HALF_UP);
    }

    public Map<String, BigDecimal> refreshRatesCache() {
        try {
            JsonNode body = restClient.get()
                .uri(FX_API_URL)
                .retrieve()
                .body(JsonNode.class);

            if (body != null && body.has("rates")) {
                Map<String, BigDecimal> fetched = new LinkedHashMap<>();
                JsonNode ratesNode = body.get("rates");
                for (String code : FALLBACK_USD_RATES.keySet()) {
                    if (ratesNode.has(code)) {
                        fetched.put(code, ratesNode.get(code).decimalValue());
                    } else {
                        fetched.put(code, FALLBACK_USD_RATES.get(code));
                    }
                }
                cacheRates(fetched);
                log.info("Synced FX rates into Redis: {}", fetched);
                return fetched;
            }
        } catch (Exception ex) {
            log.warn("Failed to fetch live FX rates, using fallback rates: {}", ex.getMessage());
        }

        cacheRates(FALLBACK_USD_RATES);
        return FALLBACK_USD_RATES;
    }

    private Map<String, BigDecimal> loadUsdRates() {
        try {
            String cachedJson = redisTemplate.opsForValue().get(REDIS_FX_KEY);
            if (cachedJson != null && !cachedJson.isBlank()) {
                return objectMapper.readValue(cachedJson, new TypeReference<>() {});
            }
        } catch (Exception ex) {
            log.warn("Failed to read FX rates from Redis: {}", ex.getMessage());
        }
        return refreshRatesCache();
    }

    private void cacheRates(Map<String, BigDecimal> rates) {
        try {
            String json = objectMapper.writeValueAsString(rates);
            redisTemplate.opsForValue().set(REDIS_FX_KEY, json, CACHE_TTL);
        } catch (Exception ex) {
            log.warn("Failed to cache FX rates in Redis: {}", ex.getMessage());
        }
    }

    private String normalizeCurrency(String code) {
        return code == null || code.isBlank() ? "USD" : code.trim().toUpperCase();
    }
}
