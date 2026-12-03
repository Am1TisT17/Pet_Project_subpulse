package com.subpulse.controller;

import com.subpulse.dto.subscription.SubscriptionRequest;
import com.subpulse.dto.subscription.SubscriptionResponse;
import com.subpulse.dto.subscription.SubscriptionStatusRequest;
import com.subpulse.entity.SubscriptionStatus;
import com.subpulse.security.UserPrincipal;
import com.subpulse.service.SubscriptionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/subscriptions")
public class SubscriptionController {

    private final SubscriptionService subscriptionService;

    public SubscriptionController(SubscriptionService subscriptionService) {
        this.subscriptionService = subscriptionService;
    }

    @GetMapping
    public List<SubscriptionResponse> list(
        @AuthenticationPrincipal UserPrincipal principal,
        @RequestParam(required = false) SubscriptionStatus status,
        @RequestParam(required = false) UUID categoryId
    ) {
        return subscriptionService.list(principal.userId(), status, categoryId);
    }

    @GetMapping("/{id}")
    public SubscriptionResponse getOne(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable UUID id
    ) {
        return subscriptionService.getOne(principal.userId(), id);
    }

    @PostMapping
    public ResponseEntity<SubscriptionResponse> create(
        @AuthenticationPrincipal UserPrincipal principal,
        @Valid @RequestBody SubscriptionRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(subscriptionService.create(principal.userId(), request));
    }

    @PutMapping("/{id}")
    public SubscriptionResponse update(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable UUID id,
        @Valid @RequestBody SubscriptionRequest request
    ) {
        return subscriptionService.update(principal.userId(), id, request);
    }

    @PatchMapping("/{id}/status")
    public SubscriptionResponse updateStatus(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable UUID id,
        @Valid @RequestBody SubscriptionStatusRequest request
    ) {
        return subscriptionService.updateStatus(principal.userId(), id, request.status());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable UUID id
    ) {
        subscriptionService.delete(principal.userId(), id);
        return ResponseEntity.noContent().build();
    }
}
