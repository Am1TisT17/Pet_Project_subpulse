package com.subpulse.service;

import com.subpulse.config.JwtProperties;
import com.subpulse.dto.auth.LoginRequest;
import com.subpulse.dto.auth.RegisterRequest;
import com.subpulse.dto.auth.UserResponse;
import com.subpulse.entity.Category;
import com.subpulse.entity.RefreshToken;
import com.subpulse.entity.User;
import com.subpulse.repository.CategoryRepository;
import com.subpulse.repository.RefreshTokenRepository;
import com.subpulse.repository.UserRepository;
import com.subpulse.security.CookieUtil;
import com.subpulse.security.JwtService;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final CategoryRepository categoryRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final JwtProperties jwtProperties;
    private final CookieUtil cookieUtil;

    public AuthService(
        UserRepository userRepository,
        RefreshTokenRepository refreshTokenRepository,
        CategoryRepository categoryRepository,
        PasswordEncoder passwordEncoder,
        JwtService jwtService,
        JwtProperties jwtProperties,
        CookieUtil cookieUtil
    ) {
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.categoryRepository = categoryRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.jwtProperties = jwtProperties;
        this.cookieUtil = cookieUtil;
    }

    @Transactional
    public UserResponse register(RegisterRequest request, HttpServletResponse response) {
        String normalizedEmail = request.email().trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException("Email is already registered");
        }

        User user = new User();
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setFullName(request.fullName().trim());
        user.setPreferredCurrency(
            request.preferredCurrency() != null && !request.preferredCurrency().isBlank()
                ? request.preferredCurrency().trim().toUpperCase()
                : "USD"
        );
        user = userRepository.save(user);

        seedDefaultCategories(user);
        issueTokensForUser(user, response);
        return UserResponse.from(user);
    }

    @Transactional
    public UserResponse login(LoginRequest request, HttpServletResponse response) {
        String normalizedEmail = request.email().trim().toLowerCase();
        User user = userRepository.findByEmail(normalizedEmail)
            .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid email or password");
        }

        issueTokensForUser(user, response);
        return UserResponse.from(user);
    }

    @Transactional
    public UserResponse refresh(String rawRefreshToken, HttpServletResponse response) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            throw new BadCredentialsException("Missing refresh token");
        }

        String tokenHash = jwtService.hashToken(rawRefreshToken);
        RefreshToken stored = refreshTokenRepository.findByTokenHash(tokenHash)
            .orElseThrow(() -> new BadCredentialsException("Invalid refresh token"));

        if (stored.isRevoked()) {
            // Replay detected: revoke all active refresh tokens for this user
            refreshTokenRepository.revokeAllByUser(stored.getUser());
            cookieUtil.clearAuthCookies(response);
            throw new BadCredentialsException("Refresh token was already revoked");
        }

        if (stored.getExpiresAt().isBefore(Instant.now())) {
            stored.setRevoked(true);
            cookieUtil.clearAuthCookies(response);
            throw new BadCredentialsException("Refresh token expired");
        }

        stored.setRevoked(true);
        User user = stored.getUser();
        issueTokensForUser(user, response);
        return UserResponse.from(user);
    }

    @Transactional
    public void logout(String rawRefreshToken, HttpServletResponse response) {
        if (rawRefreshToken != null && !rawRefreshToken.isBlank()) {
            String tokenHash = jwtService.hashToken(rawRefreshToken);
            refreshTokenRepository.findByTokenHash(tokenHash)
                .ifPresent(rt -> rt.setRevoked(true));
        }
        cookieUtil.clearAuthCookies(response);
    }

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(UUID userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new BadCredentialsException("User not found"));
        return UserResponse.from(user);
    }

    @Transactional
    public UserResponse updatePreferences(UUID userId, String preferredCurrency, String timezone) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new BadCredentialsException("User not found"));
        if (preferredCurrency != null && !preferredCurrency.isBlank()) {
            user.setPreferredCurrency(preferredCurrency.trim().toUpperCase());
        }
        if (timezone != null && !timezone.isBlank()) {
            user.setTimezone(timezone.trim());
        }
        return UserResponse.from(userRepository.save(user));
    }

    @Transactional
    public void issueTokensForUser(User user, HttpServletResponse response) {
        String accessToken = jwtService.generateAccessToken(user);
        String rawRefreshToken = jwtService.generateRefreshTokenValue();

        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setUser(user);
        refreshToken.setTokenHash(jwtService.hashToken(rawRefreshToken));
        refreshToken.setExpiresAt(Instant.now().plus(jwtProperties.refreshExpiration()));
        refreshTokenRepository.save(refreshToken);

        cookieUtil.addAuthCookies(response, accessToken, rawRefreshToken);
    }

    private void seedDefaultCategories(User user) {
        List<Category> defaults = List.of(
            createCategory(user, "Entertainment", "#EC4899", "film", new BigDecimal("50.00")),
            createCategory(user, "AI & Cloud", "#6366F1", "cpu", new BigDecimal("100.00")),
            createCategory(user, "Music & Media", "#10B981", "music", new BigDecimal("25.00")),
            createCategory(user, "Health & Fitness", "#F59E0B", "dumbbell", new BigDecimal("80.00"))
        );
        categoryRepository.saveAll(defaults);
    }

    private Category createCategory(User user, String name, String color, String icon, BigDecimal limit) {
        Category c = new Category();
        c.setUser(user);
        c.setName(name);
        c.setColorHex(color);
        c.setIcon(icon);
        c.setMonthlyBudgetLimit(limit);
        return c;
    }
}
