# syntax=docker/dockerfile:1.7

FROM node:22-bookworm-slim AS deps

ARG HTTP_PROXY
ARG HTTPS_PROXY
ENV HTTP_PROXY=${HTTP_PROXY}
ENV HTTPS_PROXY=${HTTPS_PROXY}
ENV PNPM_HOME=/pnpm
ENV PATH=${PNPM_HOME}:${PATH}

RUN corepack enable && corepack prepare pnpm@11.24.0 --activate
WORKDIR /workspace

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY backend/package.json backend/package.json
COPY judge/package.json judge/package.json
COPY frontend/package.json frontend/package.json
COPY packages/oj-contracts/package.json packages/oj-contracts/package.json
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm config set store-dir /pnpm/store && \
    pnpm install --frozen-lockfile

COPY . .

FROM deps AS backend-builder
RUN pnpm backend:build
RUN pnpm --filter fjcpc-teps-backend --prod --legacy deploy /artifact/server
RUN cp -a backend/dist /artifact/server/dist
RUN printf "import './server/dist/main.js'\n" > /artifact/index.mjs
RUN printf "import { runMigrations } from './server/dist/database/migrate.js'\nawait runMigrations().catch((err) => { console.error('Database migration failed; uncommitted changes rolled back.', err); process.exitCode = 1 })\n" > /artifact/migrate.mjs

FROM deps AS frontend-builder
ARG APP_COMMIT_ID=unknown
ARG APP_BUILD_ID=
ENV APP_COMMIT_ID=${APP_COMMIT_ID}
ENV APP_BUILD_ID=${APP_BUILD_ID}
RUN pnpm frontend:build

# -----------------------------------------------------------------------------
# Target 1: Backend Runtime (Node 22 + Production deps + Auto migration)
# -----------------------------------------------------------------------------
FROM node:22-bookworm-slim AS backend

ENV NODE_ENV=production
ENV PORT=3000
ENV RUN_MIGRATIONS=true
WORKDIR /app

COPY --from=backend-builder /artifact/server ./server
COPY --from=backend-builder /artifact/index.mjs ./index.mjs
COPY --from=backend-builder /artifact/migrate.mjs ./migrate.mjs
COPY deploy/docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

EXPOSE 3000

ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["node", "/app/index.mjs"]

# -----------------------------------------------------------------------------
# Target 2: Frontend Runtime (Nginx Alpine + PWA cache headers + API proxy)
# -----------------------------------------------------------------------------
FROM nginx:1.27-alpine AS frontend

ENV BACKEND_UPSTREAM=http://backend:3000
COPY --from=frontend-builder /workspace/frontend/dist /usr/share/nginx/html
COPY deploy/nginx.docker.conf.template /etc/nginx/templates/default.conf.template

EXPOSE 80
