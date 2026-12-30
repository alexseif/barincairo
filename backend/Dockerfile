FROM php:8.3-fpm-alpine

RUN apk add --no-cache \
    nginx \
    icu-dev \
    libzip-dev \
    zip \
    unzip \
    bash \
    && docker-php-ext-install -j$(nproc) pdo_mysql intl zip opcache \
    && rm -rf /var/cache/apk/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

ENV APP_ENV=prod

COPY composer.json composer.lock symfony.lock ./
RUN composer install --no-dev --optimize-autoloader --no-scripts --no-interaction

COPY . .

RUN mkdir -p var/cache var/log /run/nginx \
    && cp docker/nginx.conf /etc/nginx/http.d/default.conf \
    && chmod +x docker/entrypoint.sh \
    && php bin/console assets:install public --no-interaction \
    && chown -R www-data:www-data var public

EXPOSE 8000

ENTRYPOINT ["/var/www/html/docker/entrypoint.sh"]
