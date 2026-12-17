FROM node:22-bookworm-slim AS manifests
WORKDIR /workspace
RUN corepack enable && corepack prepare pnpm@11.24.0 --activate
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY judge/package.json judge/package.json
COPY packages/oj-contracts/package.json packages/oj-contracts/package.json

FROM manifests AS prod
RUN pnpm install --prod --frozen-lockfile --filter ./judge

FROM manifests AS build
RUN pnpm install --frozen-lockfile --filter ./judge
COPY packages/oj-contracts packages/oj-contracts
COPY judge judge
RUN pnpm --filter ./judge build

FROM node:22-bookworm-slim
ENV NODE_ENV=production
COPY --from=prod /workspace/node_modules /app/node_modules
WORKDIR /app/judge
COPY --from=prod /workspace/judge/node_modules ./node_modules
COPY --from=build /workspace/judge/dist ./dist
USER node
CMD ["node", "dist/main.js"]
