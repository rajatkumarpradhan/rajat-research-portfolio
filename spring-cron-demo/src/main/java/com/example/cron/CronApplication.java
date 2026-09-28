package com.example.cron;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class CronApplication {
    public static void main(String[] args) {
        ConfigurableApplicationContext context = SpringApplication.run(CronApplication.class, args);
        if ("one-shot".equals(context.getEnvironment().getProperty("app.job.mode"))) {
            System.exit(SpringApplication.exit(context));
        }
    }
}
