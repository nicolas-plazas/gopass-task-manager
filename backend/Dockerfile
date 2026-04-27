# ── Base: pin Alpine version to avoid supply-chain surprises ──────────────────
FROM node:20-alpine3.22 AS base
WORKDIR /app
# Install OpenSSL from Alpine 3.22 repositories (currently 3.5.x)
RUN apk add --no-cache openssl

# ── Dependencies ──────────────────────────────────────────────────────────────
FROM base AS deps
COPY package*.json ./
# --ignore-scripts prevents arbitrary postinstall code execution
RUN npm ci --ignore-scripts

# ── Development ───────────────────────────────────────────────────────────────
# Dev containers run on localhost only — root is acceptable here.
# Non-root enforcement happens in the production stage where it matters.
FROM base AS development
COPY --from=deps /app/node_modules ./node_modules
COPY . .
EXPOSE 4000
# prisma generate + migrate deploy run at container start so the engine binary
# and schema always match the runtime (volume mounts can shadow image binaries).
CMD ["sh", "-c", "./node_modules/.bin/prisma generate && ./node_modules/.bin/prisma migrate deploy && npm run dev"]

# ── Build ─────────────────────────────────────────────────────────────────────
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN ./node_modules/.bin/prisma generate
RUN npm run build
# Strip devDependencies before they are copied to the production image
RUN npm prune --omit=dev

# ── Production ────────────────────────────────────────────────────────────────
FROM node:20-alpine3.22 AS production
WORKDIR /app
# tini provides a minimal init process so node receives SIGTERM/SIGINT correctly
RUN apk add --no-cache openssl tini
ENV NODE_ENV=production

# Dedicated non-root user; never run app code as root
RUN addgroup --system --gid 1001 gopass && \
    adduser --system --uid 1001 --ingroup gopass gopass

# Copy only what the runtime needs, with correct ownership
COPY --from=builder --chown=gopass:gopass /app/dist        ./dist
COPY --from=builder --chown=gopass:gopass /app/node_modules ./node_modules
COPY --from=builder --chown=gopass:gopass /app/prisma      ./prisma

USER gopass

# Health check using the built-in Node runtime (no curl/wget needed)
HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
  CMD node -e "require('http').get('http://localhost:4000/api',()=>process.exit(0)).on('error',()=>process.exit(1))"

EXPOSE 4000
ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "dist/main.js"]
