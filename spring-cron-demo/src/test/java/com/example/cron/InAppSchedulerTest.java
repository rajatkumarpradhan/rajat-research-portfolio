package com.example.cron;

import static org.assertj.core.api.Assertions.assertThat;
import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = {"app.job.mode=in-app", "app.job.cron=*/1 * * * * *"})
class InAppSchedulerTest {
    @Autowired JobService job;
    @Test void scheduledMethodRuns() throws Exception {
        long deadline = System.nanoTime() + Duration.ofSeconds(4).toNanos();
        while (job.executions() == 0 && System.nanoTime() < deadline) Thread.sleep(50);
        assertThat(job.executions()).isGreaterThan(0);
    }
}
