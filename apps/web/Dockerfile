FROM nginx:1.31.11-alpine@sha256:25a0ee122bb000ec1286aa01f6dd34c8e01fb1a2c730e723398c513093cdc2c8

# Cloud Run injects PORT. The default keeps `docker run` and Compose working.
ENV PORT=8080

# Rendered over the stock `default.conf` so the image serves the site and
# nothing else.
COPY preview-origin.conf.template /etc/nginx/templates/default.conf.template

COPY dist /usr/share/nginx/html

EXPOSE 8080
