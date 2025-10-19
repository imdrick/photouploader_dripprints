# ⚡ Quick Start: Deploy to Hostinger VPS

## 🚀 **5-Minute Overview**

### **What You'll Do:**
1. Setup VPS server (Ubuntu)
2. Install software (Node, PostgreSQL, Nginx)
3. Deploy application
4. Configure web server
5. Go live!

**Total Time: ~2 hours**

---

## 📋 **Pre-Flight Check**

Before starting, make sure you have:

- [ ] Hostinger VPS account
- [ ] VPS IP address
- [ ] SSH password
- [ ] Your code ready

---

## 🎯 **Quick Deploy Commands**

### **Step 1: Connect to VPS** (2 min)

```bash
# Connect via SSH
ssh root@YOUR_VPS_IP
# Enter password when prompted
```

---

### **Step 2: Initial Setup** (5 min)

```bash
# Update system
apt update && apt upgrade -y

# Install basic tools
apt install -y curl wget git build-essential

# Create user
adduser dripprints
usermod -aG sudo dripprints
su - dripprints
```

---

### **Step 3: Install Software** (10 min)

```bash
# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Install Nginx
sudo apt install -y nginx

# Install PM2
sudo npm install -g pm2

# Verify installations
node --version
npm --version
pm2 --version
```

---

### **Step 4: Setup Database** (5 min)

```bash
# Create database
sudo -i -u postgres psql -c "CREATE DATABASE dripprints_db;"
sudo -i -u postgres psql -c "CREATE USER dripprints_user WITH PASSWORD 'STRONG_PASSWORD_HERE';"
sudo -i -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE dripprints_db TO dripprints_user;"
```

---

### **Step 5: Upload Code** (10 min)

**Option A: Via SFTP (Easier for beginners)**
- Use FileZilla or WinSCP
- Connect to VPS
- Upload `photouploadv3` folder to `/home/dripprints/`

**Option B: Via Git**
```bash
cd ~
git clone YOUR_REPO_URL photouploadv3
```

---

### **Step 6: Setup Backend** (10 min)

```bash
# Go to backend directory
cd ~/photouploadv3/backend

# Install dependencies
npm install

# Create .env file
cat > .env << 'EOF'
PORT=5000
NODE_ENV=production
DB_HOST=localhost
DB_PORT=5432
DB_NAME=dripprints_db
DB_USER=dripprints_user
DB_PASSWORD=YOUR_DATABASE_PASSWORD_HERE
SESSION_SECRET=random-secret-string-here
CORS_ORIGIN=http://YOUR_VPS_IP
MAX_FILE_SIZE=100mb
MAX_FILES=1000
EOF

# Edit .env to add your actual password and IP
nano .env
# Press Ctrl+X, then Y, then Enter to save

# Setup database schema
psql -h localhost -U dripprints_user -d dripprints_db -f database/schema.sql
psql -h localhost -U dripprints_user -d dripprints_db -f database/migrate_product_types.sql

# Create uploads directory
mkdir -p uploads
chmod 755 uploads
```

---

### **Step 7: Setup Frontend** (10 min)

```bash
# Go to frontend directory
cd ~/photouploadv3/frontend

# Install dependencies
npm install

# Create production env
echo "REACT_APP_API_URL=http://YOUR_VPS_IP:5000/api" > .env.production

# Build for production
npm run build
```

---

### **Step 8: Start Backend with PM2** (5 min)

```bash
# Go to backend
cd ~/photouploadv3/backend

# Start with PM2
pm2 start server.js --name dripprints-backend

# Setup auto-start
pm2 startup
# Run the command it gives you

# Save process list
pm2 save

# Check status
pm2 status
```

---

### **Step 9: Configure Nginx** (15 min)

```bash
# Create Nginx config
sudo nano /etc/nginx/sites-available/dripprints
```

**Paste this (replace YOUR_VPS_IP):**

```nginx
server {
    listen 80;
    server_name YOUR_VPS_IP;

    location / {
        root /home/dripprints/photouploadv3/frontend/build;
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_connect_timeout 3600;
        proxy_send_timeout 3600;
        proxy_read_timeout 3600;
    }

    location /uploads {
        alias /home/dripprints/photouploadv3/backend/uploads;
        expires 30d;
    }

    client_max_body_size 100M;
}
```

**Save: Ctrl+X, Y, Enter**

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/dripprints /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default

# Test config
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

---

### **Step 10: Setup Firewall** (5 min)

```bash
# Install and configure UFW
sudo apt install -y ufw
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

---

## ✅ **Test Your Deployment**

### **1. Open in Browser:**
```
http://YOUR_VPS_IP
```

### **2. Test Upload:**
- Fill out form
- Select photos
- Upload
- Verify photos appear

### **3. Test Admin:**
```
http://YOUR_VPS_IP/admin
Username: admin
Password: piahendrick10
```

### **4. Check Services:**
```bash
pm2 status
sudo systemctl status nginx
sudo systemctl status postgresql
```

---

## 🔒 **Security (Important!)**

### **Change Admin Password:**
```bash
psql -h localhost -U dripprints_user -d dripprints_db
```
```sql
UPDATE admins SET password = 'NEW_SECURE_PASSWORD' WHERE username = 'admin';
\q
```

---

## 🌐 **Add Domain (Optional)**

### **If you have a domain:**

1. **Point domain to VPS:**
   - Go to domain registrar
   - Add A record: `@` → `YOUR_VPS_IP`
   - Add A record: `www` → `YOUR_VPS_IP`

2. **Update Nginx config:**
```bash
sudo nano /etc/nginx/sites-available/dripprints
# Change: server_name YOUR_VPS_IP;
# To: server_name YOUR_DOMAIN.com www.YOUR_DOMAIN.com;
sudo nginx -t
sudo systemctl reload nginx
```

3. **Get SSL certificate:**
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d YOUR_DOMAIN.com -d www.YOUR_DOMAIN.com
```

4. **Update frontend:**
```bash
cd ~/photouploadv3/frontend
echo "REACT_APP_API_URL=https://YOUR_DOMAIN.com/api" > .env.production
npm run build
sudo systemctl reload nginx
```

---

## 📊 **Useful Commands**

### **View Logs:**
```bash
pm2 logs dripprints-backend
sudo tail -f /var/log/nginx/error.log
```

### **Restart Services:**
```bash
pm2 restart dripprints-backend
sudo systemctl restart nginx
```

### **Check Status:**
```bash
pm2 status
sudo systemctl status nginx
df -h  # Check disk space
free -h  # Check memory
```

---

## 🔄 **Update Application**

When you make changes:

```bash
# Pull changes
cd ~/photouploadv3
git pull  # or upload via SFTP

# Update backend
cd backend
npm install
pm2 restart dripprints-backend

# Update frontend
cd ../frontend
npm install
npm run build
```

---

## 💾 **Setup Backups**

```bash
# Create backup script
cat > ~/backup.sh << 'EOF'
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p ~/backups
pg_dump -h localhost -U dripprints_user dripprints_db > ~/backups/db_$DATE.sql
tar -czf ~/backups/uploads_$DATE.tar.gz ~/photouploadv3/backend/uploads
find ~/backups -type f -mtime +7 -delete
EOF

# Make executable
chmod +x ~/backup.sh

# Test backup
./backup.sh

# Schedule daily backups
crontab -e
# Add this line:
0 2 * * * /home/dripprints/backup.sh
```

---

## 🆘 **Quick Fixes**

### **If backend stops:**
```bash
pm2 restart dripprints-backend
pm2 logs
```

### **If site not loading:**
```bash
sudo systemctl restart nginx
sudo nginx -t
```

### **If uploads fail:**
```bash
chmod 755 ~/photouploadv3/backend/uploads
pm2 restart dripprints-backend
```

---

## 📖 **Full Documentation**

For detailed guides, see:
- **HOSTINGER_VPS_DEPLOYMENT_GUIDE.md** - Complete guide
- **DEPLOYMENT_CHECKLIST.md** - Step-by-step checklist
- **VPS_TROUBLESHOOTING.md** - Fix common issues

---

## 🎉 **You're Live!**

**Your application is now running at:**
```
http://YOUR_VPS_IP
http://YOUR_VPS_IP/admin
```

**Next steps:**
1. ✅ Change admin password
2. ✅ Test all features
3. ✅ Setup backups
4. ✅ Add domain + SSL (optional)
5. ✅ Share with users!

---

## 📞 **Need Help?**

If you get stuck:
1. Check **VPS_TROUBLESHOOTING.md**
2. Run diagnostic: `pm2 logs && sudo tail /var/log/nginx/error.log`
3. Contact Hostinger support

---

**🚀 Congratulations! You've successfully deployed DripPrints to your VPS!** 🎉

**Estimated total time:**
- Basic deployment: ~1.5 hours
- With domain + SSL: ~2 hours
- First-time setup: ~2.5 hours

