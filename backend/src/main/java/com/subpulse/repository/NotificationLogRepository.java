package com.subpulse.repository;

import com.subpulse.entity.NotificationLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface NotificationLogRepository extends JpaRepository<NotificationLog, UUID> {

    boolean existsBySubscriptionIdAndBillingDateAndChannel(
        UUID subscriptionId,
        LocalDate billingDate,
        String channel
    );

    @Query("""
        SELECT n FROM NotificationLog n
        JOIN FETCH n.subscription
        WHERE n.user.id = :userId
        ORDER BY n.sentAt DESC
        """)
    List<NotificationLog> findAllByUserIdOrderBySentAtDesc(UUID userId);
}
