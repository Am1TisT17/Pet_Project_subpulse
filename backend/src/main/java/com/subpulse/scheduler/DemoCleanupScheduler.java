package com.subpulse.scheduler;

import com.subpulse.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Component
public class DemoCleanupScheduler {

    private static final Logger log = LoggerFactory.getLogger(DemoCleanupScheduler.class);

    private final UserRepository userRepository;

    public DemoCleanupScheduler(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Scheduled(cron = "0 0 3 * * *")
    @Transactional
    public void purgeExpiredDemoUsers() {
        Instant cutoff = Instant.now().minus(24, ChronoUnit.HOURS);
        long deleted = userRepository.deleteByDemoTrueAndCreatedAtBefore(cutoff);
        if (deleted > 0) {
            log.info("Purged {} expired demo user accounts", deleted);
        }
    }
}
