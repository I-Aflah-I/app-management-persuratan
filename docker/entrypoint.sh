#!/bin/sh
set -eu

cd /var/www/html

echo "Running migrations..."
php spark migrate --all

echo "Running users:bootstrap..."
php spark users:bootstrap

echo "Starting Apache..."
exec apache2-foreground