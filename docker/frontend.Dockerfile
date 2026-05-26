# Build Stage
FROM node:24-alpine AS build
WORKDIR /app

# Copy lock files and install dependencies
COPY frontend/package*.json ./
RUN npm ci

# Copy full application code and build
COPY frontend/ ./
ENV VITE_API_URL=http://localhost:5000/api
RUN npm run build

# Nginx Server Stage
FROM nginx:1.25-alpine
COPY --from=build /app/dist /usr/share/nginx/html

# Custom minimal nginx configuration for SPA routing fallback
RUN echo 'server { \
    listen 80; \
    location / { \
        root /usr/share/nginx/html; \
        index index.html index.htm; \
        try_files $uri $uri/ /index.html; \
    } \
}' > /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
