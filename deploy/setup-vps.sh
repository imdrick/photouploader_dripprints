#!/bin/bash

# DripPrints VPS Setup Script
# Run this on a fresh Ubuntu 20.04+ VPS

set -e

echo "🚀 Starting DripPrints VPS Setup..."

# Update system
echo "📦 Updating system packages..."
sudo apt update && sudo apt upgrade -y

# Install Node.js 18
echo "📦 Installing Node.js 18..."
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Verify Node.js installation
node --version
npm --version

# Install PostgreSQL 15
echo "📦 Installing PostgreSQL 15..."
sudo apt install -y postgresql postgresql-contrib

# Start PostgreSQL
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Install Nginx
echo "📦 Installing Nginx..."
sudo apt install -y nginx

# Start Nginx
sudo systemctl start nginx
sudo systemctl enable nginx

# Install PM2
echo "📦 Installing PM2..."
sudo npm install -g pm2

# Install Certbot for SSL
echo "📦 Installing Certbot..."
sudo apt install -y certbot python3-certbot-nginx

# Create app directory
echo "📁 Creating application directory..."
sudo mkdir -p /var/www/dripprints
sudo chown -R $USER:$USER /var/www/dripprints

# Install git if not present
sudo apt install -y git

# Setup PostgreSQL Database
echo "🗄️ Setting up PostgreSQL..."
sudo -u postgres psql << EOF
CREATE DATABASE dripprints;
CREATE USER dripprints_user WITH PASSWORD 'change_this_password';
GRANT ALL PRIVILEGES ON DATABASE dripprints TO dripprints_user;
\q
EOF

# Create logs directory
mkdir -p /var/www/dripprints/backend/logs

# Setup firewall
echo "🔒 Configuring firewall..."
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw --force enable

# Setup log rotation
echo "📝 Setting up log rotation..."
sudo tee /etc/logrotate.d/dripprints << EOF
/var/www/dripprints/backend/logs/*.log {
    daily
    missingok
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 $USER $USER
}
EOF

echo ""
echo "✅ VPS Setup Complete!"
echo ""
echo "Next steps:"
echo "1. Clone your repository to /var/www/dripprints"
echo "2. Configure backend/.env with database credentials"
echo "3. Run database schema: psql -U dripprints_user -d dripprints -f backend/database/schema.sql"
echo "4. Install dependencies: cd backend && npm install --production"
echo "5. Build frontend: cd frontend && npm install && npm run build"
echo "6. Copy nginx config: sudo cp deploy/nginx.conf /etc/nginx/sites-available/dripprints"
echo "7. Enable site: sudo ln -s /etc/nginx/sites-available/dripprints /etc/nginx/sites-enabled/"
echo "8. Test nginx: sudo nginx -t"
echo "9. Restart nginx: sudo systemctl restart nginx"
echo "10. Start PM2: pm2 start deploy/ecosystem.config.js"
echo "11. Setup SSL: sudo certbot --nginx -d yourdomain.com"
echo ""
echo "Database credentials:"
echo "  Database: dripprints"
echo "  User: dripprints_user"
echo "  Password: change_this_password (CHANGE THIS!)"

