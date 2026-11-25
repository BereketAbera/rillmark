ARG NODE_IMAGE=node:24.22.2-alpine@sha256:a34ab6d7f6f4813f4d0c5469d74685604b962fbdbf5793a7bc7b4998ecb867c8
ARG CADDY_IMAGE=caddy:2-alpine@sha256:003a97808e781aa9f7e75cc2f43d34d461099031faf5e20faefb9f61126836f0
FROM ${NODE_IMAGE} AS build
WORKDIR /app
ENV CI=true NPM_CONFIG_UPDATE_NOTIFIER=false NPM_CONFIG_FUND=false
COPY package.json package-lock.json ./
RUN npm ci --no-audit
COPY packages/rillmark/package.json ./packages/rillmark/package.json
COPY apps/workbench/package.json apps/workbench/package-lock.json ./apps/workbench/
WORKDIR /app/apps/workbench
RUN npm ci --no-audit
WORKDIR /app
COPY . .
RUN npm run package:build
WORKDIR /app/apps/workbench
RUN npm run build

FROM ${NODE_IMAGE} AS app
ENV NODE_ENV=production PORT=3000 WORKFLOW_LOCAL_BASE_URL=http://127.0.0.1:3000
WORKDIR /app/apps/workbench
COPY --from=build --chown=node:node /app/apps/workbench/package*.json ./
COPY --from=build --chown=node:node /app/apps/workbench/node_modules ./node_modules
COPY --from=build --chown=node:node /app/apps/workbench/.eve ./.eve
COPY --from=build --chown=node:node /app/apps/workbench/.output ./.output
COPY --from=build --chown=node:node /app/apps/workbench/data ./data
COPY --from=build --chown=node:node /app/apps/workbench/agent ./agent
COPY --from=build --chown=node:node /app/apps/workbench/lib ./lib
COPY --from=build --chown=node:node /app/apps/workbench/scripts ./scripts
COPY --from=build --chown=node:node /app/apps/workbench/migrations ./migrations
COPY --from=build --chown=node:node /app/packages/rillmark /app/packages/rillmark
RUN mkdir -p .eve/.workflow-data && chown -R node:node .eve
USER node
EXPOSE 3000
CMD ["node", "node_modules/eve/bin/eve.js", "start", "--host", "0.0.0.0"]

FROM ${CADDY_IMAGE} AS web
COPY deploy/workbench/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/apps/workbench/dist /srv
EXPOSE 80 443
