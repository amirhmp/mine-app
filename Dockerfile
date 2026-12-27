# Build the static site
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html vite.config.js ./
COPY src ./src
RUN npm run build

# Serve it with nginx
FROM nginx:1.27-alpine
ENV PORT=3313
# The nginx image fills ${PORT} into templates at startup
COPY docker/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 3313
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD wget -q --spider "http://127.0.0.1:${PORT}/" || exit 1
