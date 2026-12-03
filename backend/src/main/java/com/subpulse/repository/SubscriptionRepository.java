package com.subpulse.repository;

import com.subpulse.entity.Subscription;
import com.subpulse.entity.SubscriptionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SubscriptionRepository extends JpaRepository<Subscription, UUID> {

    @Query("""
        SELECT s FROM Subscription s
        LEFT JOIN FETCH s.category
        WHERE s.user.id = :userId
        ORDER BY s.nextBillingDate ASC
        """)
    List<Subscription> findAllByUserIdOrderByNextBillingDateAsc(UUID userId);

    @Query("""
        SELECT s FROM Subscription s
        LEFT JOIN FETCH s.category
        WHERE s.user.id = :userId AND s.status = :status
        ORDER BY s.nextBillingDate ASC
        """)
    List<Subscription> findAllByUserIdAndStatusOrderByNextBillingDateAsc(UUID userId, SubscriptionStatus status);

    @Query("""
        SELECT s FROM Subscription s
        LEFT JOIN FETCH s.category
        WHERE s.id = :id AND s.user.id = :userId
        """)
    Optional<Subscription> findByIdAndUserId(UUID id, UUID userId);

    @Query("""
        SELECT s FROM Subscription s
        JOIN FETCH s.user u
        LEFT JOIN FETCH s.category
        WHERE s.status = 'ACTIVE'
          AND u.telegramChatId IS NOT NULL
          AND s.nextBillingDate BETWEEN :fromDate AND :toDate
        """)
    List<Subscription> findActiveDueForReminder(LocalDate fromDate, LocalDate toDate);
}
