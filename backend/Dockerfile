# syntax=docker/dockerfile:1
# Production image of the Spring Boot backend. Tests are not run here: CI runs them (Testcontainers needs Docker).
# Configuration comes only from the environment at runtime (DEVTECH_* variables, see backend/.env.example).

FROM eclipse-temurin:25-jdk-noble AS build
WORKDIR /src
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN chmod +x mvnw && ./mvnw --batch-mode --no-transfer-progress --quiet dependency:go-offline
COPY src/ src/
RUN ./mvnw --batch-mode --no-transfer-progress --quiet -DskipTests package \
    && cp target/devtech-website-backend-*.jar /src/app.jar

FROM eclipse-temurin:25-jre-noble
RUN groupadd --system app && useradd --system --gid app --no-create-home --shell /usr/sbin/nologin app
WORKDIR /app
COPY --from=build --chown=root:root /src/app.jar app.jar
USER app
ENV SPRING_PROFILES_ACTIVE=prod \
    JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75 -XX:+ExitOnOutOfMemoryError"
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
