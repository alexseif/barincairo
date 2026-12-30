# --- Stage 1: Build Vite SPA ---
FROM node:22-slim AS builder
WORKDIR /app

COPY package*.json tsconfig*.json vite.config.ts openapi.json ./
RUN npm ci --legacy-peer-deps --no-audit --no-fund --fetch-retries=5

COPY . .

ARG VITE_API_URL=
ARG VITE_WHATSAPP_NUMBER=+201004006332
ARG VITE_CONTACT_EMAIL=alex.seif@gmail.com
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_WHATSAPP_NUMBER=$VITE_WHATSAPP_NUMBER
ENV VITE_CONTACT_EMAIL=$VITE_CONTACT_EMAIL

RUN npm run build

# --- Stage 2: Serve SPA with Nginx ---
FROM nginx:alpine AS runner
WORKDIR /usr/share/nginx/html

RUN rm -rf ./*
COPY --from=builder /app/dist ./
COPY docker/frontend-nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 3000
CMD ["nginx", "-g", "daemon off;"]
