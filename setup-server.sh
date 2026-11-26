#!/bin/bash
set -e

echo "=========================================================="
echo "   RockyBlog (Stock247) Complete Server Setup Script      "
echo "=========================================================="

DOMAIN="stock-247.com"

# 1. Update system packages
echo "[1/6] Updating system and verifying prerequisites..."
apt update -y
apt install -y nginx certbot python3-certbot-nginx curl git

# 2. Check Docker installation
if ! command -v docker &> /dev/null; then
    echo "[-] Installing Docker..."
    curl -fsSL https://get.docker.com -o get-docker.sh
    sh get-docker.sh
    rm -f get-docker.sh
fi

# 3. Setup environment configuration
echo "[2/6] Checking .env configuration..."
if [ ! -f .env ]; then
    echo "[-] Creating .env from .env.example..."
    cp .env.example .env
fi

# 4. Configure Host Nginx
echo "[3/6] Configuring Nginx reverse proxy for $DOMAIN..."
cat << 'EOF' > /etc/nginx/sites-available/stock-247.com
server {
    listen 80;
    server_name stock-247.com www.stock-247.com;

    client_max_body_size 50M;

    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
EOF

ln -sf /etc/nginx/sites-available/stock-247.com /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx

# 5. Build and launch Docker containers
echo "[4/6] Building and starting Docker services..."
docker compose down || true
docker compose build --no-cache app
docker compose up -d

# 6. Apply database schema
echo "[5/6] Syncing database schema with Prisma..."
docker compose exec -T app npx prisma db push || true
docker compose exec -T app npx tsx prisma/reset-admin.ts || true

# 7. Obtain SSL certificate with Certbot
echo "[6/6] Requesting Let's Encrypt SSL Certificate for $DOMAIN..."
certbot --nginx -d stock-247.com -d www.stock-247.com --non-interactive --agree-tos -m karanmack5356@gmail.com --redirect || true

echo "=========================================================="
echo "   Setup Finished! App running at https://$DOMAIN         "
echo "=========================================================="
