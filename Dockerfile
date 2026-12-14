FROM node:20-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci || npm install

COPY vite.config.js index.html drinks.html careers.html styles.css drinks.css careers.css kinetic.css ./
COPY js ./js
COPY assets ./assets
RUN npm run build

FROM nginx:alpine

# Replace default Nginx site config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy Vite-built HTML + minified/hashed bundles
COPY --from=builder /app/dist/ /usr/share/nginx/html/

# Copy root SEO/icon files and static media directory
COPY favicon.ico apple-touch-icon.png site.webmanifest robots.txt sitemap.xml llms.txt /usr/share/nginx/html/
COPY assets /usr/share/nginx/html/assets

EXPOSE 80
