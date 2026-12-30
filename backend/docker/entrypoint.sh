#!/bin/sh
set -e

php bin/console doctrine:schema:update --force --no-interaction
php bin/console app:seed-venues --no-interaction
php bin/console cache:clear --no-interaction
chown -R www-data:www-data var public

php-fpm -D
exec nginx -g "daemon off;"
