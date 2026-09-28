package com.example.cron;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(name = "app.job.mode", havingValue = "in-app", matchIfMissing = true)
public class InAppScheduler {
    private final JobService job;
    public InAppScheduler(JobService job) { this.job = job; }

    @Scheduled(cron = "${app.job.cron}", zone = "${app.job.zone}")
    public void tick() { job.runJob(); }
}
