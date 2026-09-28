FROM eclipse-temurin:21-jre
WORKDIR /app
COPY target/spring-cron-demo-0.1.0.jar /app/app.jar
USER 10001:10001
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
