FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /build
COPY backend/pom.xml .
COPY backend/src ./src
RUN mvn --batch-mode --no-transfer-progress verify

FROM eclipse-temurin:17-jre
ARG GCV_RELEASE_COMMIT=unversioned
LABEL org.opencontainers.image.revision=$GCV_RELEASE_COMMIT
WORKDIR /app
COPY --from=build /build/target/backend-0.0.1-SNAPSHOT.jar /app/gcv.jar
RUN mkdir -p /var/lib/gcv/photos && chown 10001:10001 /var/lib/gcv/photos
USER 10001:10001
ENTRYPOINT ["java", "-Djava.awt.headless=true", "-jar", "/app/gcv.jar"]
