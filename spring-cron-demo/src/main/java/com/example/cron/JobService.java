package com.example.cron;

import java.time.Instant;
import java.util.concurrent.atomic.AtomicInteger;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class JobService {
    private static final Logger log = LoggerFactory.getLogger(JobService.class);
    private final AtomicInteger count = new AtomicInteger();

    public void runJob() {
        int invocation = count.incrementAndGet();
        log.info("Example job execution={} at={}", invocation, Instant.now());
        // Replace this idempotent demo work with your real business operation.
    }

    public int executions() { return count.get(); }
}
