package com.subpulse.security;

import com.subpulse.config.JwtProperties;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.Arrays;
import java.util.Optional;

@Component
public class CookieUtil {

    public static final String ACCESS_TOKEN_COOKIE = "subpulse_access";
    public static final String REFRESH_TOKEN_COOKIE = "subpulse_refresh";

    private final JwtProperties props;

    public CookieUtil(JwtProperties props) {
        this.props = props;
    }

    public void addAuthCookies(HttpServletResponse response, String accessToken, String refreshToken) {
        addCookie(response, ACCESS_TOKEN_COOKIE, accessToken, props.accessExpiration(), "/");
        addCookie(response, REFRESH_TOKEN_COOKIE, refreshToken, props.refreshExpiration(), "/api/v1/auth");
    }

    public void clearAuthCookies(HttpServletResponse response) {
        addCookie(response, ACCESS_TOKEN_COOKIE, "", Duration.ZERO, "/");
        addCookie(response, REFRESH_TOKEN_COOKIE, "", Duration.ZERO, "/api/v1/auth");
    }

    public Optional<String> extractCookie(HttpServletRequest request, String name) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) {
            return Optional.empty();
        }
        return Arrays.stream(cookies)
            .filter(c -> name.equals(c.getName()))
            .map(Cookie::getValue)
            .filter(v -> v != null && !v.isBlank())
            .findFirst();
    }

    private void addCookie(HttpServletResponse response, String name, String value, Duration maxAge, String path) {
        ResponseCookie cookie = ResponseCookie.from(name, value)
            .httpOnly(true)
            .secure(props.cookieSecure())
            .sameSite("Lax")
            .path(path)
            .maxAge(maxAge)
            .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }
}
