# ---- build ----
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /build

# Copy the POM first so dependency resolution is cached between source changes.
COPY pom.xml .
RUN mvn -B dependency:go-offline

COPY src ./src
RUN mvn -B clean package -DskipTests

# ---- run ----
FROM eclipse-temurin:21-jre-jammy
WORKDIR /app

RUN groupadd --system nexserve && useradd --system --gid nexserve nexserve

COPY --from=build /build/target/*.jar app.jar
RUN chown nexserve:nexserve app.jar
USER nexserve

EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "/app/app.jar"]
