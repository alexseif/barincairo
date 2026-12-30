# Production Deployment Guide: barincairo.com

Deploy `barincairo.com` on any Ubuntu Linux server running Docker and host Nginx.

## 1. Architecture on Server

- **Host Nginx** terminates HTTPS (Certbot) and proxies:
  - `barincairo.com` -> `127.0.0.1:3001` (Frontend SPA container)
  - `barincairo.com/api/` and `api.barincairo.com` -> `127.0.0.1:8000` (Symfony 6.4 LTS + EasyAdmin 4 container)
- **MySQL 8** runs inside Docker (`127.0.0.1:3307:3306`) and is never exposed publicly.

## 2. First-Time Server Setup

```bash
sudo mkdir -p /var/www/barincairo.com
sudo chown -R $USER:$USER /var/www/barincairo.com
git clone git@github.com:alexseif/barincairo.git /var/www/barincairo.com
cd /var/www/barincairo.com
cp .env.example .env
```

Edit `.env` with strong production credentials:

```env
MYSQL_DATABASE=barincairo
MYSQL_USER=barincairo
MYSQL_PASSWORD=YOUR_STRONG_MYSQL_PASSWORD
MYSQL_ROOT_PASSWORD=YOUR_STRONG_ROOT_PASSWORD
APP_ENV=prod
SECRET_KEY=YOUR_64_CHAR_RANDOM_HEX_SECRET
FRONTEND_PORT=3001
NEXT_PUBLIC_WHATSAPP_NUMBER=+201004006332
NEXT_PUBLIC_CONTACT_EMAIL=alex.seif@gmail.com
ADMIN_USERNAME=admin@barincairo.com
ADMIN_PASSWORD=YOUR_STRONG_ADMIN_PASSWORD
```

## 3. Configure Host Nginx & SSL

```bash
sudo cp /var/www/barincairo.com/nginx.conf.example /etc/nginx/sites-available/barincairo.conf
sudo ln -sf /etc/nginx/sites-available/barincairo.conf /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
sudo certbot --nginx -d barincairo.com -d www.barincairo.com -d api.barincairo.com
```

## 4. Deploy

```bash
cd /var/www/barincairo.com
chmod +x deploy.sh
./deploy.sh
```

On startup, the Symfony container automatically syncs the Doctrine schema, seeds any missing bars/categories/vibes, and clears the production cache.

## 5. GitHub Actions Auto-Deploy

Add these repository secrets in GitHub (`Settings -> Secrets and variables -> Actions`):
- `HOST_IP`
- `HOST_USER`
- `SSH_PRIVATE_KEY`

Every push to `main` runs ESLint, TypeScript, Vitest, Vite build, and Symfony PHPUnit against MySQL 8 before deploying via SSH using `./deploy.sh`.
