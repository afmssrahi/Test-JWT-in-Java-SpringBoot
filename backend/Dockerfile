# Stage 1: Build
FROM maven:3.9.4-eclipse-temurin-21 AS build
WORKDIR /app

COPY pom.xml .
COPY src ./src

RUN mvn -B -DskipTests package

# Stage 2: Runtime
FROM eclipse-temurin:21-jdk
WORKDIR /app

# Copy the built JAR
COPY --from=build /app/target/backend-0.0.1-SNAPSHOT.jar app.jar

# Copy the wait-for-it script from your local folder into the container
COPY wait-for-it.sh /app/wait-for-it.sh

# Make it executable inside the container
RUN chmod +x /app/wait-for-it.sh

# Wait for MySQL before starting Spring Boot
ENTRYPOINT ["./wait-for-it.sh", "mysql:3306", "--timeout=60", "--", "java", "-jar", "app.jar"]


