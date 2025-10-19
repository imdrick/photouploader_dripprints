# 🔧 VPS Deployment Troubleshooting Guide

## 📋 **Quick Diagnostic Commands**

Run these first to identify issues:

```bash
# Check all services status
pm2 status
sudo systemctl status nginx
sudo systemctl status postgresql

# Check recent logs
pm2 logs --lines 50
sudo tail -50 /var/log/nginx/error.log

# Check disk space
df -h

# Check memory
free -h

# Check listening ports
sudo netstat -tulpn | grep LISTEN

# Test backend API
curl http://localhost:5000/api/sizes
```

---

## ❌ **Common Issues & Solutions**

### **1. Cannot Connect to VPS via SSH**

**Symptoms:**
```
ssh: connect to host YOUR_IP port 22: Connection refused
```

**Solutions:**

```bash
# A. Check if you're using correct IP
ping YOUR_VPS_IP

# B. Check if SSH port is different
ssh -p 2222 root@YOUR_VPS_IP

# C. Reset SSH in Hostinger hPanel:
# 1. Login to hPanel
# 2. Go to VPS section
# 3. Settings → Reset SSH
```

**Prevention:**
- Save SSH credentials securely
- Use SSH keys instead of passwords

---

### **2. Backend Not Starting**

**Symptoms:**
```
pm2 status shows 'errored' or 'stopped'
```

**Solution:**

```bash
# Check logs for errors
pm2 logs dripprints-backend --lines 100

# Common causes:

# A. Port already in use
sudo netstat -tulpn | grep :5000
# Kill the process if found
sudo kill -9 PID_NUMBER

# B. Missing .env file
cd ~/photouploadv3/backend
ls -la .env
# Create if missing
nano .env

# C. Missing dependencies
npm install

# D. Database connection error
# Check .env database credentials
cat .env | grep DB_

# Test database connection
psql -h localhost -U dripprints_user -d dripprints_db

# E. Permission issues
chmod 755 ~/photouploadv3/backend/uploads

# Restart backend
pm2 restart dripprints-backend
pm2 logs
```

---

### **3. Frontend Shows White Screen / 404**

**Symptoms:**
- Browser shows blank page
- Or "404 Not Found"

**Solution:**

```bash
# A. Check if build exists
ls -la ~/photouploadv3/frontend/build
# If missing:
cd ~/photouploadv3/frontend
npm run build

# B. Check Nginx config
sudo nginx -t
# Fix any errors shown

# C. Check Nginx is running
sudo systemctl status nginx
# Start if not running
sudo systemctl start nginx

# D. Check file permissions
sudo chmod -R 755 ~/photouploadv3/frontend/build

# E. Check Nginx error log
sudo tail -f /var/log/nginx/error.log

# F. Reload Nginx
sudo systemctl reload nginx
```

---

### **4. API Calls Failing (CORS Error)**

**Symptoms:**
```
Console: Access to fetch has been blocked by CORS policy
```

**Solution:**

```bash
# Update backend .env
cd ~/photouploadv3/backend
nano .env

# Add your domain to CORS_ORIGIN
CORS_ORIGIN=http://YOUR_VPS_IP,https://YOUR_DOMAIN.com,https://www.YOUR_DOMAIN.com

# Save and restart backend
pm2 restart dripprints-backend

# Also update frontend config
cd ~/photouploadv3/frontend
nano .env.production

# Should have:
REACT_APP_API_URL=https://YOUR_DOMAIN.com/api

# Rebuild frontend
npm run build

# Reload Nginx
sudo systemctl reload nginx
```

---

### **5. Cannot Upload Photos**

**Symptoms:**
- Upload fails with 500 error
- Or "Permission denied"

**Solution:**

```bash
# A. Check uploads directory exists
ls -la ~/photouploadv3/backend/uploads

# Create if missing
mkdir -p ~/photouploadv3/backend/uploads

# B. Fix permissions
chmod 755 ~/photouploadv3/backend/uploads
chown -R dripprints:dripprints ~/photouploadv3/backend/uploads

# C. Check disk space
df -h
# If disk is full, clean up:
# Delete old backups
rm -rf ~/backups/*
# Clean PM2 logs
pm2 flush

# D. Check Nginx file size limit
sudo nano /etc/nginx/sites-available/dripprints
# Should have:
client_max_body_size 100M;

# E. Check backend .env
cat ~/photouploadv3/backend/.env | grep MAX_
# Should have:
MAX_FILE_SIZE=100mb
MAX_FILES=1000

# F. Restart services
pm2 restart dripprints-backend
sudo systemctl reload nginx

# Test upload
pm2 logs dripprints-backend
# Try uploading and watch logs
```

---

### **6. Database Connection Error**

**Symptoms:**
```
Error: connect ECONNREFUSED 127.0.0.1:5432
Error: password authentication failed
```

**Solution:**

```bash
# A. Check PostgreSQL is running
sudo systemctl status postgresql
# Start if not running
sudo systemctl start postgresql

# B. Test database connection
psql -h localhost -U dripprints_user -d dripprints_db
# Enter password when prompted

# If login fails:
# C. Reset database password
sudo -i -u postgres
psql
```

```sql
-- Change password
ALTER USER dripprints_user WITH PASSWORD 'new_password';
\q
```

```bash
exit

# D. Update .env with new password
cd ~/photouploadv3/backend
nano .env
# Update DB_PASSWORD

# E. Restart backend
pm2 restart dripprints-backend
```

---

### **7. Nginx 502 Bad Gateway**

**Symptoms:**
- Browser shows "502 Bad Gateway"

**Solution:**

```bash
# This means Nginx can't reach backend

# A. Check if backend is running
pm2 status
# Start if not running
pm2 start ~/photouploadv3/backend/server.js --name dripprints-backend

# B. Check backend port
# Backend should be on port 5000
pm2 logs dripprints-backend | grep "listening"

# C. Test backend directly
curl http://localhost:5000/api/sizes
# Should return JSON

# D. Check Nginx proxy settings
sudo nano /etc/nginx/sites-available/dripprints
# Should have:
proxy_pass http://localhost:5000;

# E. Check Nginx error log
sudo tail -f /var/log/nginx/error.log

# F. Restart everything
pm2 restart dripprints-backend
sudo systemctl restart nginx
```

---

### **8. SSL Certificate Error**

**Symptoms:**
- "Your connection is not private"
- Certificate expired

**Solution:**

```bash
# A. Check certificate status
sudo certbot certificates

# B. Renew certificate
sudo certbot renew

# C. If renewal fails, delete and recreate
sudo certbot delete
sudo certbot --nginx -d YOUR_DOMAIN.com -d www.YOUR_DOMAIN.com

# D. Check DNS is pointing to VPS
nslookup YOUR_DOMAIN.com
# Should show your VPS IP

# E. Check Nginx SSL config
sudo nano /etc/nginx/sites-available/dripprints
# Should have SSL lines added by Certbot

# F. Reload Nginx
sudo systemctl reload nginx
```

---

### **9. Images Not Loading**

**Symptoms:**
- Thumbnails don't show
- 404 on image URLs

**Solution:**

```bash
# A. Check uploads directory
ls -la ~/photouploadv3/backend/uploads

# B. Check Nginx static file config
sudo nano /etc/nginx/sites-available/dripprints

# Should have:
location /uploads {
    alias /home/dripprints/photouploadv3/backend/uploads;
    access_log off;
}

# C. Fix permissions
chmod 755 ~/photouploadv3/backend/uploads
chmod 644 ~/photouploadv3/backend/uploads/*

# D. Check frontend image URLs
# In browser console, check the image URL format
# Should be: https://YOUR_DOMAIN.com/uploads/filename.jpg

# E. Reload Nginx
sudo systemctl reload nginx
```

---

### **10. PM2 Process Dies After Reboot**

**Symptoms:**
- Backend works, but stops after server restart

**Solution:**

```bash
# A. Setup PM2 startup
pm2 startup
# Copy and run the command it gives you

# B. Save PM2 process list
pm2 save

# C. Test by rebooting
sudo reboot

# Wait 2 minutes, reconnect, then check:
pm2 status
# Should show backend running
```

---

### **11. Out of Memory Error**

**Symptoms:**
```
Error: Cannot allocate memory
Backend crashes randomly
```

**Solution:**

```bash
# A. Check memory usage
free -h
# If swap is 0:

# B. Create swap file (2GB)
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile

# C. Make permanent
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab

# D. Verify
free -h

# E. Restart backend
pm2 restart dripprints-backend
```

---

### **12. Admin Panel Not Accessible**

**Symptoms:**
- `/admin` shows 404 or blank page

**Solution:**

```bash
# A. Check frontend build includes admin files
ls -la ~/photouploadv3/frontend/build

# B. Check Nginx config
sudo nano /etc/nginx/sites-available/dripprints

# Should have:
location / {
    root /home/dripprints/photouploadv3/frontend/build;
    try_files $uri $uri/ /index.html;
}

# C. Rebuild frontend
cd ~/photouploadv3/frontend
npm run build

# D. Reload Nginx
sudo systemctl reload nginx

# E. Clear browser cache
# Or try incognito mode
```

---

### **13. ZIP Download Contains "blob" Files**

**Symptoms:**
- Downloaded ZIP has files named "blob" without extensions

**Solution:**

```bash
# A. Run the fix script
cd ~/photouploadv3/backend
node scripts/fix-blob-files.js

# This will:
# - Rename blob files to .jpg
# - Update database records

# B. Restart backend
pm2 restart dripprints-backend

# C. Test download again
```

---

### **14. Slow Upload Speed**

**Symptoms:**
- Uploads take very long
- Timeout errors

**Solution:**

```bash
# A. Increase Nginx timeouts
sudo nano /etc/nginx/sites-available/dripprints

# Add/update these:
client_max_body_size 100M;
client_body_timeout 3600s;
proxy_connect_timeout 3600;
proxy_send_timeout 3600;
proxy_read_timeout 3600;

# B. Check backend timeouts
cd ~/photouploadv3/backend
nano .env
# Should have high limits

# C. Reload Nginx
sudo systemctl reload nginx

# D. Restart backend
pm2 restart dripprints-backend
```

---

### **15. Firewall Blocking Access**

**Symptoms:**
- Cannot access site from browser
- "Connection timed out"

**Solution:**

```bash
# A. Check firewall status
sudo ufw status

# B. Allow required ports
sudo ufw allow 22/tcp   # SSH
sudo ufw allow 80/tcp   # HTTP
sudo ufw allow 443/tcp  # HTTPS

# C. Enable firewall
sudo ufw enable

# D. Verify
sudo ufw status verbose

# E. Check if port is listening
sudo netstat -tulpn | grep :80
sudo netstat -tulpn | grep :443
```

---

## 🔍 **Diagnostic Script**

Save this as `diagnose.sh` and run when troubleshooting:

```bash
#!/bin/bash
echo "=== DripPrints Diagnostic Report ==="
echo ""
echo "--- System Info ---"
uname -a
df -h
free -h
echo ""
echo "--- Services Status ---"
pm2 status
sudo systemctl status nginx --no-pager
sudo systemctl status postgresql --no-pager
echo ""
echo "--- Listening Ports ---"
sudo netstat -tulpn | grep LISTEN
echo ""
echo "--- Recent Backend Logs ---"
pm2 logs dripprints-backend --lines 20 --nostream
echo ""
echo "--- Recent Nginx Errors ---"
sudo tail -20 /var/log/nginx/error.log
echo ""
echo "--- Backend API Test ---"
curl -s http://localhost:5000/api/sizes | head -5
echo ""
echo "--- Disk Space ---"
du -sh ~/photouploadv3/backend/uploads
echo ""
echo "=== Diagnostic Complete ==="
```

**Make executable and run:**
```bash
chmod +x diagnose.sh
./diagnose.sh
```

---

## 🚨 **Emergency Commands**

### **Complete Restart:**
```bash
pm2 restart all
sudo systemctl restart nginx
sudo systemctl restart postgresql
```

### **Check Everything:**
```bash
pm2 status && sudo systemctl status nginx && sudo systemctl status postgresql
```

### **View All Logs:**
```bash
pm2 logs & sudo tail -f /var/log/nginx/error.log
```

---

## 📞 **Getting Help**

### **Before Asking for Help, Collect:**

1. **Error messages:**
   ```bash
   pm2 logs dripprints-backend --lines 100 > backend_error.log
   sudo tail -100 /var/log/nginx/error.log > nginx_error.log
   ```

2. **System info:**
   ```bash
   pm2 status
   df -h
   free -h
   ```

3. **Configuration:**
   ```bash
   sudo nginx -t
   cat ~/photouploadv3/backend/.env
   ```

### **Support Resources:**
- Hostinger Support: https://www.hostinger.com/contact
- PM2 Docs: https://pm2.keymetrics.io/docs/
- Nginx Docs: https://nginx.org/en/docs/

---

## ✅ **Prevention Checklist**

To avoid issues in the future:

- [ ] Setup automated backups
- [ ] Monitor disk space regularly
- [ ] Keep system updated (`apt update && apt upgrade`)
- [ ] Review logs weekly
- [ ] Test backups monthly
- [ ] Document any custom changes
- [ ] Use strong passwords
- [ ] Keep dependencies updated

---

**🔧 Most issues can be fixed by checking logs, restarting services, and verifying configurations!** 🚀

