FROM nginx:alpine

# Replace default Nginx site config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy all static website files (including drinks flavor studio page)
COPY index.html drinks.html styles.css drinks.css /usr/share/nginx/html/
COPY js /usr/share/nginx/html/js
COPY assets /usr/share/nginx/html/assets

EXPOSE 80
