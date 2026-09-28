package com.example.cron;

import static org.assertj.core.api.Assertions.assertThat;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = "app.job.mode=one-shot")
class OneShotRunnerTest {
    @Autowired JobService job;
    @Test void runnerRunsAtStartup() { assertThat(job.executions()).isEqualTo(1); }
}
