#!/usr/bin/env bash
# Laravel production deploy (run on the server after git pull / release).
set -euo pipefail

cd "$(dirname "$0")/.."

echo "==> Composer (no dev)"
composer install --no-dev --optimize-autoloader

echo "==> Storage link"
php artisan storage:link --force 2>/dev/null || php artisan storage:link

echo "==> Migrate"
php artisan migrate --force

echo "==> Cache & optimize (config, events, routes, views)"
php artisan optimize

echo "==> Frontend assets (run npm ci && npm run build locally or in CI if node is on server)"
if command -v npm >/dev/null 2>&1; then
  npm ci --omit=dev 2>/dev/null || npm install --omit=dev
  npm run build
else
  echo "    (skipped: npm not found — build assets before upload or install Node)"
fi

echo "==> Done. Queue: ensure php artisan queue:work (supervisor) if you use async jobs."
echo "==> Scraper: configure news-scraper/.env and pm2 start news-scraper/ecosystem.config.cjs"
