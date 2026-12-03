package com.subpulse.repository;

import com.subpulse.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    long deleteByDemoTrueAndCreatedAtBefore(Instant cutoff);
}
