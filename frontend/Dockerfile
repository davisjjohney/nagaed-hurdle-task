# Stage 1: Build static React bundle
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .

ARG VITE_AUTH_API_URL=/api
ARG VITE_AI_API_URL=/api
ENV VITE_AUTH_API_URL=$VITE_AUTH_API_URL
ENV VITE_AI_API_URL=$VITE_AI_API_URL

RUN npm run build

# Stage 2: Unprivileged Nginx runtime
FROM nginxinc/nginx-unprivileged:alpine AS runner
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
