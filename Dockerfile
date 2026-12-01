FROM nginx:alpine

# Replace default Nginx site config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy static website files
COPY index.html styles.css /usr/share/nginx/html/
COPY js /usr/share/nginx/html/js
COPY assets /usr/share/nginx/html/assets

EXPOSE 80
