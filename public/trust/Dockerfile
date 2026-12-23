# Target 2: Hardened EU VPS / Hetzner Static Deployment (Multi-Stage Docker + Nginx)
# Zero Node.js runtime in production image; serves static `out/` only.

FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:1.27-alpine AS runner

# Remove default site config and copy hardened static-export server config
RUN rm -f /etc/nginx/conf.d/default.conf
COPY deploy/docker-eu/nginx.conf /etc/nginx/conf.d/default.conf

# Copy exported static site only (0 server code, 0 node_modules)
COPY --from=builder /app/out /usr/share/nginx/html

# Create empty placeholder directory for optional BasicAuth mount
RUN mkdir -p /etc/nginx/auth && chown -R nginx:nginx /usr/share/nginx/html /var/cache/nginx /var/log/nginx

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/ >/dev/null 2>&1 || exit 1

CMD ["nginx", "-g", "daemon off;"]
