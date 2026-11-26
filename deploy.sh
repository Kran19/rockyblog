#!/bin/bash
set -e

echo "========================================="
echo "   Updating RockyBlog to Latest Version  "
echo "========================================="

# Ensure .env exists
if [ ! -f .env ]; then
  echo "[-] Creating .env from .env.example..."
  cp .env.example .env
fi

echo "[1/3] Fetching and syncing latest code from origin/main..."
git fetch origin main
git reset --hard origin/main

echo "[2/3] Rebuilding Docker container with fresh assets..."
docker compose build --no-cache app
docker compose up -d

echo "[3/3] Syncing Prisma database schema..."
docker compose exec -T app npx prisma db push || true
docker compose exec -T app npx tsx prisma/reset-admin.ts || true

echo "========================================="
echo "   Deployment Complete Successfully!     "
echo "========================================="
