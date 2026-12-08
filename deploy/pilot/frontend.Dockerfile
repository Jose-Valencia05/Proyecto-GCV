FROM node:24-bookworm-slim
ENV NEXT_TELEMETRY_DISABLED=1 PLAYWRIGHT_BROWSERS_PATH=/opt/gcv-browsers
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund \
    && ./node_modules/.bin/playwright-core install --with-deps --only-shell chromium \
    && rm -rf /var/lib/apt/lists/*
COPY --chown=node:node frontend/ ./
RUN npm run build -- --webpack && chown -R node:node /app/.next
ENV NODE_ENV=production
ARG GCV_RELEASE_COMMIT=unversioned
LABEL org.opencontainers.image.revision=$GCV_RELEASE_COMMIT
USER node
CMD ["npm", "run", "start", "--", "--hostname", "0.0.0.0"]
