# Stage 1: Build
FROM public.ecr.aws/docker/library/node:26-bookworm-slim AS builder

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci

# Copy project files
COPY . .

# Build frontend
RUN npm run build

# Stage 2: Production
FROM public.ecr.aws/docker/library/nginx:alpine AS production

# Copy build files
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
