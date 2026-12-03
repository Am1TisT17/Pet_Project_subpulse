package com.subpulse.controller;

import com.subpulse.dto.auth.LoginRequest;
import com.subpulse.dto.auth.RegisterRequest;
import com.subpulse.dto.auth.UpdatePreferencesRequest;
import com.subpulse.dto.auth.UserResponse;
import com.subpulse.security.CookieUtil;
import com.subpulse.security.UserPrincipal;
import com.subpulse.service.AuthService;
import com.subpulse.service.DemoLoginService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;
    private final DemoLoginService demoLoginService;
    private final CookieUtil cookieUtil;

    public AuthController(
        AuthService authService,
        DemoLoginService demoLoginService,
        CookieUtil cookieUtil
    ) {
        this.authService = authService;
        this.demoLoginService = demoLoginService;
        this.cookieUtil = cookieUtil;
    }

    @PostMapping("/register")
    public ResponseEntity<UserResponse> register(
        @Valid @RequestBody RegisterRequest request,
        HttpServletResponse response
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(authService.register(request, response));
    }

    @PostMapping("/login")
    public ResponseEntity<UserResponse> login(
        @Valid @RequestBody LoginRequest request,
        HttpServletResponse response
    ) {
        return ResponseEntity.ok(authService.login(request, response));
    }

    @PostMapping("/demo")
    public ResponseEntity<UserResponse> demoLogin(HttpServletResponse response) {
        return ResponseEntity.ok(demoLoginService.loginAsDemo(response));
    }

    @PostMapping("/refresh")
    public ResponseEntity<UserResponse> refresh(
        HttpServletRequest request,
        HttpServletResponse response
    ) {
        String rawRefreshToken = cookieUtil.extractCookie(request, CookieUtil.REFRESH_TOKEN_COOKIE)
            .orElse(null);
        return ResponseEntity.ok(authService.refresh(rawRefreshToken, response));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
        HttpServletRequest request,
        HttpServletResponse response
    ) {
        String rawRefreshToken = cookieUtil.extractCookie(request, CookieUtil.REFRESH_TOKEN_COOKIE)
            .orElse(null);
        authService.logout(rawRefreshToken, response);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    public ResponseEntity<UserResponse> me(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(authService.getCurrentUser(principal.userId()));
    }

    @PatchMapping("/preferences")
    public ResponseEntity<UserResponse> updatePreferences(
        @AuthenticationPrincipal UserPrincipal principal,
        @Valid @RequestBody UpdatePreferencesRequest request
    ) {
        return ResponseEntity.ok(
            authService.updatePreferences(principal.userId(), request.preferredCurrency(), request.timezone())
        );
    }
}
