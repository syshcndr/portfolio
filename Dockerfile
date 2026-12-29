FROM nginx:alpine
COPY index.html styles.css app.js arena.js data.js favicon.svg /usr/share/nginx/html/
EXPOSE 80
