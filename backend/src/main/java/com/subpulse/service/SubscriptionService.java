package com.subpulse.service;

import com.subpulse.dto.subscription.SubscriptionRequest;
import com.subpulse.dto.subscription.SubscriptionResponse;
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

import java.util.List;
import java.util.UUID;

@Service
public class SubscriptionService {

    private final SubscriptionRepository subscriptionRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    public SubscriptionService(
        SubscriptionRepository subscriptionRepository,
        CategoryRepository categoryRepository,
        UserRepository userRepository
    ) {
        this.subscriptionRepository = subscriptionRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<SubscriptionResponse> list(UUID userId, SubscriptionStatus status, UUID categoryId) {
        List<Subscription> subs = status != null
            ? subscriptionRepository.findAllByUserIdAndStatusOrderByNextBillingDateAsc(userId, status)
            : subscriptionRepository.findAllByUserIdOrderByNextBillingDateAsc(userId);

        return subs.stream()
            .filter(s -> categoryId == null || (s.getCategory() != null && categoryId.equals(s.getCategory().getId())))
            .map(SubscriptionResponse::from)
            .toList();
    }

    @Transactional(readOnly = true)
    public SubscriptionResponse getOne(UUID userId, UUID id) {
        Subscription sub = subscriptionRepository.findByIdAndUserId(id, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Subscription not found"));
        return SubscriptionResponse.from(sub);
    }

    @Transactional
    public SubscriptionResponse create(UUID userId, SubscriptionRequest request) {
        User user = userRepository.getReferenceById(userId);
        Subscription sub = new Subscription();
        sub.setUser(user);
        applyFields(userId, sub, request);
        return SubscriptionResponse.from(subscriptionRepository.save(sub));
    }

    @Transactional
    public SubscriptionResponse update(UUID userId, UUID id, SubscriptionRequest request) {
        Subscription sub = subscriptionRepository.findByIdAndUserId(id, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Subscription not found"));
        applyFields(userId, sub, request);
        return SubscriptionResponse.from(subscriptionRepository.save(sub));
    }

    @Transactional
    public SubscriptionResponse updateStatus(UUID userId, UUID id, SubscriptionStatus status) {
        Subscription sub = subscriptionRepository.findByIdAndUserId(id, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Subscription not found"));
        sub.setStatus(status);
        return SubscriptionResponse.from(subscriptionRepository.save(sub));
    }

    @Transactional
    public void delete(UUID userId, UUID id) {
        Subscription sub = subscriptionRepository.findByIdAndUserId(id, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Subscription not found"));
        subscriptionRepository.delete(sub);
    }

    private void applyFields(UUID userId, Subscription sub, SubscriptionRequest request) {
        if (request.categoryId() != null) {
            Category category = categoryRepository.findByIdAndUserId(request.categoryId(), userId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
            sub.setCategory(category);
        } else {
            sub.setCategory(null);
        }

        sub.setName(request.name().trim());
        sub.setProviderUrl(request.providerUrl() != null && !request.providerUrl().isBlank() ? request.providerUrl().trim() : null);
        sub.setAmount(request.amount());
        sub.setCurrency(request.currency().trim().toUpperCase());
        sub.setBillingCycle(request.billingCycle());
        sub.setNextBillingDate(request.nextBillingDate());
        sub.setStatus(request.status() != null ? request.status() : SubscriptionStatus.ACTIVE);
        sub.setRemindDaysBefore(request.remindDaysBefore() != null ? request.remindDaysBefore() : 2);
        sub.setNotes(request.notes());
    }
}
