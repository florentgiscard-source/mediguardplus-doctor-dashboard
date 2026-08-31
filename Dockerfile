FROM node:20-alpine AS builder
WORKDIR /app
ARG VITE_API_URL=https://api.mediguardci.com/api/v1
ENV VITE_API_URL=$VITE_API_URL
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# M4 : image officielle non-root (UID 101, écoute sur 8080 > 1024)
FROM nginxinc/nginx-unprivileged:alpine AS final
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget --spider -q http://127.0.0.1:8080/ || exit 1
CMD ["nginx", "-g", "daemon off;"]
