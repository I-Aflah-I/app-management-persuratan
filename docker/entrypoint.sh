#!/bin/sh
set -eu

cd /var/www/html

php spark migrate --all
php spark users:bootstrap

exec apache2-foreground
