package com.example.cron;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(name = "app.job.mode", havingValue = "one-shot")
public class OneShotRunner implements CommandLineRunner {
    private final JobService job;
    public OneShotRunner(JobService job) { this.job = job; }
    @Override public void run(String... args) { job.runJob(); }
}
