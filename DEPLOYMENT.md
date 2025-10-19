# 🚀 Deployment Guide - DripPrints Photo Uploader

This guide covers deploying DripPrints to a Hostinger VPS or any Ubuntu-based VPS.

## 📋 Prerequisites

- VPS with Ubuntu 20.04+ (Hostinger KVM 1 or KVM 2 recommended)
- Domain name pointed to your VPS IP
- SSH access to your VPS
- Git repository with your code

## 🎯 Deployment Steps

### Step 1: Prepare Your VPS

SSH into your VPS:
```bash
ssh root@your-vps-ip
```

Run the automated setup script:
```bash
cd /tmp
wget https://raw.githubusercontent.com/your-repo/photouploadv3/main/deploy/setup-vps.sh
chmod +x setup-vps.sh
./setup-vps.sh
```

Or manually install dependencies:
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Install Nginx
sudo apt install -y nginx

# Install PM2
sudo npm install -g pm2

# Install Certbot for SSL
sudo apt install -y certbot python3-certbot-nginx
```

### Step 2: Setup PostgreSQL Database

```bash
sudo -u postgres psql
```

```sql
CREATE DATABASE dripprints;
CREATE USER dripprints_user WITH PASSWORD 'your_secure_password_here';
GRANT ALL PRIVILEGES ON DATABASE dripprints TO dripprints_user;
\q
```

### Step 3: Deploy Application Code

```bash
# Create directory
sudo mkdir -p /var/www/dripprints
sudo chown -R $USER:$USER /var/www/dripprints

# Clone repository
cd /var/www/dripprints
git clone https://github.com/your-username/photouploadv3.git .

# Or upload via SCP/SFTP
```

### Step 4: Configure Backend

```bash
cd /var/www/dripprints/backend

# Install dependencies
npm install --production

# Create .env file
cat > .env << 'EOF'
PORT=5000
NODE_ENV=production

DB_HOST=localhost
DB_PORT=5432
DB_NAME=dripprints
DB_USER=dripprints_user
DB_PASSWORD=your_secure_password_here

MAX_FILE_SIZE=10485760
UPLOAD_DIR=./uploads
SESSION_EXPIRY_DAYS=7
EOF

# Create uploads directory
mkdir -p uploads

# Run database schema
psql -U dripprints_user -d dripprints -f database/schema.sql
```

### Step 5: Build Frontend

```bash
cd /var/www/dripprints/frontend

# Install dependencies
npm install

# Create production .env
echo "REACT_APP_API_URL=https://yourdomain.com/api" > .env

# Build for production
npm run build
```

### Step 6: Configure Nginx

```bash
# Copy nginx config
sudo cp /var/www/dripprints/deploy/nginx.conf /etc/nginx/sites-available/dripprints

# Edit the config with your domain
sudo nano /etc/nginx/sites-available/dripprints
# Replace 'yourdomain.com' with your actual domain

# Enable site
sudo ln -s /etc/nginx/sites-available/dripprints /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# If test is successful, restart Nginx
sudo systemctl restart nginx
```

### Step 7: Start Backend with PM2

```bash
cd /var/www/dripprints

# Start application
pm2 start deploy/ecosystem.config.js --env production

# Save PM2 configuration
pm2 save

# Setup PM2 to start on boot
pm2 startup
# Run the command that PM2 outputs

# Check status
pm2 status
pm2 logs dripprints-backend
```

### Step 8: Setup SSL Certificate

```bash
# Get SSL certificate from Let's Encrypt
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Follow the prompts
# Certbot will automatically update your Nginx config
```

### Step 9: Setup Automatic Cleanup

```bash
# Make cleanup script executable
chmod +x /var/www/dripprints/backend/cleanup.js

# Add to crontab (runs daily at 2 AM)
(crontab -l 2>/dev/null; echo "0 2 * * * cd /var/www/dripprints/backend && node cleanup.js >> /var/log/dripprints-cleanup.log 2>&1") | crontab -

# Verify crontab
crontab -l
```

### Step 10: Configure Firewall

```bash
# Allow SSH, HTTP, and HTTPS
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'

# Enable firewall
sudo ufw enable

# Check status
sudo ufw status
```

## ✅ Verify Deployment

### Check Services

```bash
# Check Nginx
sudo systemctl status nginx

# Check PostgreSQL
sudo systemctl status postgresql

# Check PM2
pm2 status
pm2 logs dripprints-backend --lines 50

# Check disk space
df -h

# Check memory
free -h
```

### Test Application

1. **Open your domain in browser**: `https://yourdomain.com`
2. **Test API health**: `https://yourdomain.com/api/health`
3. **Test upload flow**:
   - Enter name and details
   - Upload a test photo
   - Verify file appears in backend/uploads/

### Check Logs

```bash
# PM2 logs
pm2 logs dripprints-backend

# Nginx access logs
sudo tail -f /var/log/nginx/dripprints_access.log

# Nginx error logs
sudo tail -f /var/log/nginx/dripprints_error.log

# Cleanup logs
tail -f /var/log/dripprints-cleanup.log
```

## 🔄 Updates and Maintenance

### Deploy Updates

```bash
cd /var/www/dripprints

# Pull latest changes
git pull origin main

# Update backend
cd backend
npm install --production
pm2 restart dripprints-backend

# Update frontend
cd ../frontend
npm install
npm run build

# Reload Nginx
sudo systemctl reload nginx
```

### Backup Database

```bash
# Create backup
pg_dump -U dripprints_user dripprints > /var/backups/dripprints_$(date +%Y%m%d).sql

# Automate daily backups
(crontab -l 2>/dev/null; echo "0 3 * * * pg_dump -U dripprints_user dripprints > /var/backups/dripprints_\$(date +\%Y\%m\%d).sql") | crontab -
```

### Restore Database

```bash
psql -U dripprints_user -d dripprints < /var/backups/dripprints_20240101.sql
```

### Monitor Resources

```bash
# Install htop
sudo apt install -y htop

# Monitor in real-time
htop

# Check PM2 monitoring
pm2 monit
```

## 🐛 Troubleshooting

### Backend not starting

```bash
# Check PM2 logs
pm2 logs dripprints-backend --err

# Check database connection
psql -U dripprints_user -d dripprints -c "SELECT 1"

# Restart backend
pm2 restart dripprints-backend
```

### 502 Bad Gateway

```bash
# Check if backend is running
pm2 status

# Check Nginx config
sudo nginx -t

# Check backend port
sudo netstat -tlnp | grep 5000

# Restart services
pm2 restart dripprints-backend
sudo systemctl restart nginx
```

### SSL Certificate Issues

```bash
# Renew certificate manually
sudo certbot renew

# Test renewal
sudo certbot renew --dry-run

# Check certificate status
sudo certbot certificates
```

### Disk Space Full

```bash
# Check disk usage
df -h

# Find large files
sudo du -h /var/www/dripprints | sort -rh | head -20

# Clean old uploads
cd /var/www/dripprints/backend
node cleanup.js

# Clean npm cache
npm cache clean --force

# Clean PM2 logs
pm2 flush
```

### High Memory Usage

```bash
# Check memory
free -h

# Restart PM2
pm2 restart all

# Reduce PM2 instances
pm2 scale dripprints-backend 1
```

## 🔐 Security Checklist

- [ ] Change default PostgreSQL password
- [ ] Enable firewall (UFW)
- [ ] Setup SSL certificate
- [ ] Configure rate limiting in Nginx
- [ ] Disable SSH password authentication (use keys)
- [ ] Setup fail2ban
- [ ] Regular security updates
- [ ] Monitor access logs
- [ ] Backup database regularly

### Enable SSH Key Authentication

```bash
# On your local machine, generate key if needed
ssh-keygen -t ed25519 -C "your_email@example.com"

# Copy key to server
ssh-copy-id root@your-vps-ip

# On server, disable password auth
sudo nano /etc/ssh/sshd_config
# Set: PasswordAuthentication no
sudo systemctl restart sshd
```

### Install Fail2Ban

```bash
sudo apt install -y fail2ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

## 📊 Performance Optimization

### Enable Redis Caching (Optional)

```bash
# Install Redis
sudo apt install -y redis-server

# Configure Redis
sudo nano /etc/redis/redis.conf
# Set: bind 127.0.0.1
# Set: maxmemory 256mb
# Set: maxmemory-policy allkeys-lru

# Restart Redis
sudo systemctl restart redis
```

### Configure Nginx Caching

Add to your Nginx config:
```nginx
proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=api_cache:10m max_size=1g inactive=60m;

location /api/ {
    proxy_cache api_cache;
    proxy_cache_valid 200 10m;
    proxy_cache_bypass $http_pragma $http_authorization;
    # ... rest of config
}
```

## 🎉 Deployment Complete!

Your DripPrints application should now be live at `https://yourdomain.com`

For additional support, check the main README.md or open an issue on GitHub.

