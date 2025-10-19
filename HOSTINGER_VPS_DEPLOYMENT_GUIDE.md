# 🚀 Complete Hostinger VPS Deployment Guide - DripPrints

## 📋 **Table of Contents**

1. [Prerequisites](#prerequisites)
2. [VPS Setup on Hostinger](#vps-setup-on-hostinger)
3. [Server Initial Setup](#server-initial-setup)
4. [Install Required Software](#install-required-software)
5. [Setup PostgreSQL Database](#setup-postgresql-database)
6. [Deploy Application](#deploy-application)
7. [Setup PM2 Process Manager](#setup-pm2-process-manager)
8. [Configure Nginx](#configure-nginx)
9. [Setup SSL Certificate](#setup-ssl-certificate)
10. [Environment Configuration](#environment-configuration)
11. [Final Testing](#final-testing)
12. [Troubleshooting](#troubleshooting)

---

## 📌 **Prerequisites**

### **What You Need:**

- [ ] Hostinger VPS account
- [ ] Domain name (optional but recommended)
- [ ] SSH client (PuTTY for Windows, or Terminal for Mac/Linux)
- [ ] Your application code ready

---

## 1️⃣ **VPS Setup on Hostinger**

### **Step 1: Purchase VPS**

1. Go to [Hostinger VPS Hosting](https://www.hostinger.com/vps-hosting)
2. Choose a plan (recommended: **VPS 2** or higher for production)
3. Complete purchase

### **Step 2: Access VPS Panel**

1. Login to [Hostinger hPanel](https://hpanel.hostinger.com/)
2. Go to **VPS** section
3. Click on your VPS

### **Step 3: Get VPS Credentials**

You'll see:
```
IP Address: 123.45.67.89
Root Password: [shown in panel]
SSH Port: 22
```

**⚠️ Save these credentials securely!**

### **Step 4: Choose Operating System**

1. In VPS panel, go to **"Operating System"**
2. Choose: **Ubuntu 22.04** (recommended)
3. Click **"Change OS"**
4. Wait 5-10 minutes for installation

---

## 2️⃣ **Server Initial Setup**

### **Step 1: Connect via SSH**

#### **Windows (PowerShell or CMD):**
```bash
ssh root@YOUR_VPS_IP
```

#### **Mac/Linux (Terminal):**
```bash
ssh root@YOUR_VPS_IP
```

**Enter password when prompted**

### **Step 2: Update System**

```bash
# Update package lists
apt update

# Upgrade all packages
apt upgrade -y

# Install essential tools
apt install -y curl wget git build-essential
```

### **Step 3: Create Non-Root User**

```bash
# Create new user
adduser dripprints

# Add to sudo group
usermod -aG sudo dripprints

# Switch to new user
su - dripprints
```

**From now on, use this user instead of root!**

---

## 3️⃣ **Install Required Software**

### **A. Install Node.js (v18 LTS)**

```bash
# Install Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Verify installation
node --version  # Should show v18.x.x
npm --version   # Should show 9.x.x
```

### **B. Install PostgreSQL**

```bash
# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Start PostgreSQL service
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Verify installation
sudo systemctl status postgresql
```

### **C. Install Nginx**

```bash
# Install Nginx
sudo apt install -y nginx

# Start Nginx
sudo systemctl start nginx
sudo systemctl enable nginx

# Check status
sudo systemctl status nginx
```

### **D. Install PM2 (Process Manager)**

```bash
# Install PM2 globally
sudo npm install -g pm2

# Verify installation
pm2 --version
```

---

## 4️⃣ **Setup PostgreSQL Database**

### **Step 1: Create Database and User**

```bash
# Switch to postgres user
sudo -i -u postgres

# Access PostgreSQL
psql

# Inside PostgreSQL, run these commands:
```

```sql
-- Create database
CREATE DATABASE dripprints_db;

-- Create user with password
CREATE USER dripprints_user WITH PASSWORD 'YOUR_STRONG_PASSWORD_HERE';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE dripprints_db TO dripprints_user;

-- Exit
\q
```

```bash
# Exit postgres user
exit
```

### **Step 2: Configure PostgreSQL for Remote Access** (if needed)

```bash
# Edit postgresql.conf
sudo nano /etc/postgresql/14/main/postgresql.conf

# Find and change:
listen_addresses = 'localhost'
# (Keep as localhost if only accessing locally)

# Save: Ctrl+X, then Y, then Enter

# Edit pg_hba.conf
sudo nano /etc/postgresql/14/main/pg_hba.conf

# Add this line:
local   all   dripprints_user   md5

# Restart PostgreSQL
sudo systemctl restart postgresql
```

---

## 5️⃣ **Deploy Application**

### **Step 1: Clone Your Repository**

#### **Option A: Using Git (Recommended)**

```bash
# Go to home directory
cd ~

# Clone repository (replace with your repo URL)
git clone https://github.com/YOUR_USERNAME/photouploadv3.git

# Or if you don't have a repo, upload files via SFTP
```

#### **Option B: Upload via SFTP**

**Windows (FileZilla):**
1. Download [FileZilla](https://filezilla-project.org/)
2. Connect:
   - Host: `sftp://YOUR_VPS_IP`
   - Username: `dripprints`
   - Password: `your_password`
   - Port: `22`
3. Upload your `photouploadv3` folder to `/home/dripprints/`

**Mac/Linux (SCP):**
```bash
# From your local machine
scp -r photouploadv3 dripprints@YOUR_VPS_IP:/home/dripprints/
```

### **Step 2: Setup Backend**

```bash
# Go to project directory
cd ~/photouploadv3/backend

# Install dependencies
npm install

# Create .env file
nano .env
```

**Add this to `.env`:**
```env
PORT=5000
NODE_ENV=production

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=dripprints_db
DB_USER=dripprints_user
DB_PASSWORD=YOUR_STRONG_PASSWORD_HERE

# Session Secret (generate random string)
SESSION_SECRET=your-super-secret-random-string-here-change-this

# CORS Origin (your domain or VPS IP)
CORS_ORIGIN=http://YOUR_VPS_IP,http://YOUR_DOMAIN.com,https://YOUR_DOMAIN.com

# Upload limits
MAX_FILE_SIZE=100mb
MAX_FILES=1000
```

**Save: Ctrl+X, then Y, then Enter**

### **Step 3: Setup Database Schema**

```bash
# Still in backend directory
# Run database migrations
psql -h localhost -U dripprints_user -d dripprints_db -f database/schema.sql

# Enter password when prompted

# Run product types migration
psql -h localhost -U dripprints_user -d dripprints_db -f database/migrate_product_types.sql
```

### **Step 4: Create Uploads Directory**

```bash
# Create uploads directory with proper permissions
mkdir -p ~/photouploadv3/backend/uploads
chmod 755 ~/photouploadv3/backend/uploads
```

### **Step 5: Test Backend**

```bash
# Test run
npm run dev

# If it starts successfully, press Ctrl+C to stop
```

---

## 6️⃣ **Build and Setup Frontend**

### **Step 1: Build React App**

```bash
# Go to frontend directory
cd ~/photouploadv3/frontend

# Install dependencies
npm install

# Create production .env
nano .env.production
```

**Add this:**
```env
REACT_APP_API_URL=http://YOUR_VPS_IP:5000/api
```

**For domain (after DNS setup):**
```env
REACT_APP_API_URL=https://YOUR_DOMAIN.com/api
```

**Save and exit**

### **Step 2: Build Frontend**

```bash
# Build for production
npm run build

# This creates a 'build' folder
```

---

## 7️⃣ **Setup PM2 Process Manager**

### **Step 1: Start Backend with PM2**

```bash
# Go to backend directory
cd ~/photouploadv3/backend

# Start with PM2
pm2 start server.js --name "dripprints-backend"

# Check status
pm2 status

# View logs
pm2 logs dripprints-backend
```

### **Step 2: Setup PM2 Startup**

```bash
# Generate startup script
pm2 startup

# Copy and run the command it gives you (will look like this):
sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u dripprints --hp /home/dripprints

# Save PM2 process list
pm2 save

# Test restart
sudo reboot
# Wait 2 minutes, then reconnect via SSH

# Check if backend is running
pm2 status
```

---

## 8️⃣ **Configure Nginx**

### **Step 1: Create Nginx Configuration**

```bash
# Create config file
sudo nano /etc/nginx/sites-available/dripprints
```

**Add this configuration:**

```nginx
server {
    listen 80;
    server_name YOUR_VPS_IP YOUR_DOMAIN.com www.YOUR_DOMAIN.com;

    # Frontend (React build)
    location / {
        root /home/dripprints/photouploadv3/frontend/build;
        try_files $uri $uri/ /index.html;
        
        # Gzip compression
        gzip on;
        gzip_types text/css application/javascript application/json;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Increase timeouts for large uploads
        proxy_connect_timeout 3600;
        proxy_send_timeout 3600;
        proxy_read_timeout 3600;
        send_timeout 3600;
    }

    # Static uploads folder
    location /uploads {
        alias /home/dripprints/photouploadv3/backend/uploads;
        access_log off;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    # Increase client body size for large uploads
    client_max_body_size 100M;
    client_body_timeout 3600s;
}
```

**Replace:**
- `YOUR_VPS_IP` with your actual VPS IP
- `YOUR_DOMAIN.com` with your domain (if you have one)

**Save: Ctrl+X, then Y, then Enter**

### **Step 2: Enable Configuration**

```bash
# Create symbolic link
sudo ln -s /etc/nginx/sites-available/dripprints /etc/nginx/sites-enabled/

# Remove default config
sudo rm /etc/nginx/sites-enabled/default

# Test configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

---

## 9️⃣ **Setup SSL Certificate (HTTPS)**

### **⚠️ Only if you have a domain!**

### **Step 1: Point Domain to VPS**

1. Go to your domain registrar (GoDaddy, Namecheap, etc.)
2. Add **A Record**:
   ```
   Type: A
   Host: @
   Value: YOUR_VPS_IP
   TTL: 3600
   ```
3. Add **A Record** for www:
   ```
   Type: A
   Host: www
   Value: YOUR_VPS_IP
   TTL: 3600
   ```
4. Wait 5-30 minutes for DNS propagation

### **Step 2: Install Certbot**

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d YOUR_DOMAIN.com -d www.YOUR_DOMAIN.com

# Follow prompts:
# - Enter email address
# - Agree to terms
# - Choose: Redirect HTTP to HTTPS (option 2)
```

### **Step 3: Test SSL Auto-Renewal**

```bash
# Test renewal
sudo certbot renew --dry-run

# If successful, you're all set!
```

### **Step 4: Update Frontend Config**

```bash
# Go to frontend
cd ~/photouploadv3/frontend

# Update .env.production
nano .env.production
```

**Change to:**
```env
REACT_APP_API_URL=https://YOUR_DOMAIN.com/api
```

**Rebuild frontend:**
```bash
npm run build
```

---

## 🔟 **Environment Configuration**

### **Backend Environment Variables**

```bash
cd ~/photouploadv3/backend
nano .env
```

**Production `.env` should have:**

```env
# Server
PORT=5000
NODE_ENV=production

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=dripprints_db
DB_USER=dripprints_user
DB_PASSWORD=YOUR_DATABASE_PASSWORD

# Security
SESSION_SECRET=generate-long-random-string-here

# CORS (add your domain)
CORS_ORIGIN=https://YOUR_DOMAIN.com,https://www.YOUR_DOMAIN.com

# Upload Configuration
MAX_FILE_SIZE=100mb
MAX_FILES=1000
UPLOAD_DIR=./uploads

# Rate Limiting
RATE_LIMIT_MAX=1000
RATE_LIMIT_WINDOW=900000
```

---

## ✅ **Final Testing**

### **Step 1: Test Backend**

```bash
# Check PM2 status
pm2 status

# Check logs
pm2 logs dripprints-backend --lines 50

# Test API directly
curl http://localhost:5000/api/health
```

### **Step 2: Test Frontend**

```bash
# Open in browser
http://YOUR_VPS_IP
# Or
https://YOUR_DOMAIN.com
```

### **Step 3: Test Functionality**

1. **Homepage:**
   - [ ] Form loads correctly
   - [ ] Print sizes dropdown works
   - [ ] Can submit form

2. **Upload:**
   - [ ] Can select photos
   - [ ] Upload progress shows
   - [ ] Photos appear in gallery

3. **Photo Editor:**
   - [ ] Can click photos
   - [ ] Enhancements work
   - [ ] Can save changes
   - [ ] Can delete photos

4. **Folders:**
   - [ ] View folders button works
   - [ ] Can see all sessions
   - [ ] Can rename folders
   - [ ] Can upload more photos

5. **Admin Panel:**
   - [ ] Can access `/admin`
   - [ ] Can login
   - [ ] Can view folders
   - [ ] Can download ZIP
   - [ ] Can manage product types
   - [ ] Can manage sizes

---

## 🛡️ **Security Best Practices**

### **1. Firewall Setup**

```bash
# Install UFW
sudo apt install -y ufw

# Allow SSH
sudo ufw allow 22/tcp

# Allow HTTP
sudo ufw allow 80/tcp

# Allow HTTPS
sudo ufw allow 443/tcp

# Enable firewall
sudo ufw enable

# Check status
sudo ufw status
```

### **2. Secure PostgreSQL**

```bash
# Edit pg_hba.conf
sudo nano /etc/postgresql/14/main/pg_hba.conf

# Make sure you have:
local   all   postgres   peer
local   all   dripprints_user   md5
host    all   all   127.0.0.1/32   md5

# Restart PostgreSQL
sudo systemctl restart postgresql
```

### **3. Regular Backups**

```bash
# Create backup script
nano ~/backup.sh
```

**Add:**
```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/home/dripprints/backups"

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup database
pg_dump -h localhost -U dripprints_user dripprints_db > $BACKUP_DIR/db_backup_$DATE.sql

# Backup uploads
tar -czf $BACKUP_DIR/uploads_backup_$DATE.tar.gz /home/dripprints/photouploadv3/backend/uploads

# Delete old backups (keep last 7 days)
find $BACKUP_DIR -type f -mtime +7 -delete

echo "Backup completed: $DATE"
```

**Make executable:**
```bash
chmod +x ~/backup.sh

# Test backup
./backup.sh

# Add to crontab (daily at 2 AM)
crontab -e

# Add this line:
0 2 * * * /home/dripprints/backup.sh >> /home/dripprints/backup.log 2>&1
```

### **4. Change Admin Password**

```bash
# Connect to database
psql -h localhost -U dripprints_user -d dripprints_db

# Change admin password
UPDATE admins SET password = 'YOUR_NEW_SECURE_PASSWORD' WHERE username = 'admin';

# Exit
\q
```

**⚠️ Important: Use a strong password!**

---

## 🔧 **Troubleshooting**

### **Issue: Backend not starting**

```bash
# Check PM2 logs
pm2 logs dripprints-backend

# Check if port is in use
sudo netstat -tulpn | grep :5000

# Restart backend
pm2 restart dripprints-backend
```

### **Issue: Frontend shows 404**

```bash
# Check Nginx error log
sudo tail -f /var/log/nginx/error.log

# Check Nginx config
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

### **Issue: Cannot upload photos**

```bash
# Check uploads directory permissions
ls -la ~/photouploadv3/backend/uploads

# Fix permissions
chmod 755 ~/photouploadv3/backend/uploads

# Check backend logs
pm2 logs dripprints-backend
```

### **Issue: Database connection error**

```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Test connection
psql -h localhost -U dripprints_user -d dripprints_db

# Check .env file
cat ~/photouploadv3/backend/.env
```

### **Issue: API not accessible**

```bash
# Check if backend is running
pm2 status

# Check Nginx config
sudo nginx -t

# Check firewall
sudo ufw status

# Test API directly
curl http://localhost:5000/api/sizes
```

---

## 🔄 **Updating Application**

### **When you make changes:**

```bash
# Pull latest code (if using Git)
cd ~/photouploadv3
git pull

# Update backend
cd backend
npm install
pm2 restart dripprints-backend

# Update frontend
cd ../frontend
npm install
npm run build

# Reload Nginx
sudo systemctl reload nginx
```

---

## 📊 **Monitoring**

### **Check Application Health**

```bash
# PM2 dashboard
pm2 monit

# Check logs
pm2 logs

# System resources
htop
# (Install: sudo apt install htop)

# Disk usage
df -h

# Memory usage
free -h

# Check Nginx access logs
sudo tail -f /var/log/nginx/access.log
```

---

## 📝 **Quick Commands Cheat Sheet**

```bash
# Backend
pm2 status                           # Check backend status
pm2 restart dripprints-backend       # Restart backend
pm2 logs dripprints-backend          # View logs

# Nginx
sudo systemctl status nginx          # Check Nginx status
sudo systemctl reload nginx          # Reload Nginx config
sudo nginx -t                        # Test Nginx config

# PostgreSQL
sudo systemctl status postgresql     # Check PostgreSQL status
psql -h localhost -U dripprints_user -d dripprints_db  # Connect to database

# System
sudo reboot                          # Reboot server
df -h                                # Check disk space
free -h                              # Check memory
htop                                 # Monitor resources
```

---

## 🎉 **Success Checklist**

- [ ] VPS is running Ubuntu 22.04
- [ ] Node.js 18 installed
- [ ] PostgreSQL installed and configured
- [ ] Database created with schema
- [ ] Application code uploaded
- [ ] Backend .env configured
- [ ] Frontend built for production
- [ ] PM2 running backend
- [ ] Nginx configured and running
- [ ] SSL certificate installed (if using domain)
- [ ] Firewall configured
- [ ] Application accessible via browser
- [ ] All features tested and working
- [ ] Backups configured
- [ ] Admin password changed

---

## 🚀 **Your Application is Live!**

**Access your application:**
- **HTTP:** `http://YOUR_VPS_IP`
- **HTTPS:** `https://YOUR_DOMAIN.com`
- **Admin:** `https://YOUR_DOMAIN.com/admin`

**Credentials:**
- **Admin Username:** `admin`
- **Admin Password:** `[your new password]`

---

## 📞 **Need Help?**

**Common Resources:**
- Hostinger Support: [https://www.hostinger.com/contact](https://www.hostinger.com/contact)
- PM2 Docs: [https://pm2.keymetrics.io/docs/](https://pm2.keymetrics.io/docs/)
- Nginx Docs: [https://nginx.org/en/docs/](https://nginx.org/en/docs/)
- PostgreSQL Docs: [https://www.postgresql.org/docs/](https://www.postgresql.org/docs/)

---

**🎉 Congratulations! Your DripPrints application is now live on Hostinger VPS!** 🚀

