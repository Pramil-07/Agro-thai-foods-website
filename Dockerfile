FROM nginx:alpine

# Replace default Nginx site config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy all static website files (HTML, CSS, SEO & icon root files)
COPY index.html drinks.html styles.css drinks.css kinetic.css /usr/share/nginx/html/
COPY favicon.ico apple-touch-icon.png site.webmanifest robots.txt sitemap.xml llms.txt /usr/share/nginx/html/
COPY js /usr/share/nginx/html/js
COPY assets /usr/share/nginx/html/assets

EXPOSE 80
