# ✅ Hostinger VPS Deployment Checklist

## 📋 **Pre-Deployment**

- [ ] Hostinger VPS purchased
- [ ] Domain name ready (optional)
- [ ] SSH access credentials saved
- [ ] Application code ready

---

## 🖥️ **Server Setup** (30 minutes)

- [ ] Ubuntu 22.04 installed
- [ ] Connected via SSH
- [ ] System updated (`apt update && apt upgrade`)
- [ ] Non-root user created (`dripprints`)
- [ ] Switched to non-root user

---

## 📦 **Software Installation** (20 minutes)

- [ ] Node.js 18 installed
- [ ] PostgreSQL installed and running
- [ ] Nginx installed and running
- [ ] PM2 installed globally
- [ ] Git installed

---

## 🗄️ **Database Setup** (10 minutes)

- [ ] Database `dripprints_db` created
- [ ] User `dripprints_user` created with strong password
- [ ] Privileges granted
- [ ] Schema SQL executed
- [ ] Product types migration executed
- [ ] Connection tested

---

## 📂 **Application Deployment** (30 minutes)

### Backend:
- [ ] Code uploaded to server
- [ ] Dependencies installed (`npm install`)
- [ ] `.env` file created with production values
- [ ] Uploads directory created with permissions
- [ ] Test run successful

### Frontend:
- [ ] Dependencies installed
- [ ] `.env.production` created
- [ ] Production build created (`npm run build`)
- [ ] Build directory exists

---

## 🔄 **Process Management** (10 minutes)

- [ ] Backend started with PM2
- [ ] PM2 startup script configured
- [ ] PM2 process list saved
- [ ] Auto-start tested (after reboot)

---

## 🌐 **Web Server Configuration** (20 minutes)

- [ ] Nginx config file created
- [ ] Config enabled (symlink created)
- [ ] Default config removed
- [ ] Nginx config tested (`nginx -t`)
- [ ] Nginx reloaded

---

## 🔒 **SSL Setup** (15 minutes) - Optional

- [ ] Domain DNS configured (A records)
- [ ] DNS propagation verified
- [ ] Certbot installed
- [ ] SSL certificate obtained
- [ ] Auto-renewal tested
- [ ] Frontend rebuilt with HTTPS URL

---

## 🛡️ **Security** (15 minutes)

- [ ] UFW firewall enabled
- [ ] Ports 22, 80, 443 allowed
- [ ] PostgreSQL secured (local only)
- [ ] Admin password changed
- [ ] Strong passwords used everywhere

---

## 💾 **Backup Setup** (10 minutes)

- [ ] Backup script created
- [ ] Script tested
- [ ] Cron job configured
- [ ] Backup directory created

---

## ✅ **Testing** (20 minutes)

### Backend API:
- [ ] Health check endpoint works
- [ ] Sizes API responds
- [ ] Upload endpoint works
- [ ] Database queries work

### Frontend:
- [ ] Homepage loads
- [ ] Form works
- [ ] Print sizes load
- [ ] Can submit form

### Upload Flow:
- [ ] Can select photos
- [ ] Upload works (try 10+ photos)
- [ ] Progress shows correctly
- [ ] Photos appear in gallery
- [ ] Thumbnails load

### Photo Management:
- [ ] Can click photos to edit
- [ ] Enhancements work
- [ ] Save changes works
- [ ] Delete works
- [ ] Real-time updates work

### Folders:
- [ ] View folders works
- [ ] Can see all sessions
- [ ] Can rename folders
- [ ] Can upload more photos
- [ ] Copy link works

### Admin Panel:
- [ ] Can access `/admin`
- [ ] Login works
- [ ] Dashboard loads
- [ ] Statistics show correctly
- [ ] Can view folders
- [ ] Can download ZIP
- [ ] ZIP contains images (not blobs)
- [ ] Can manage product types
- [ ] Can add product type
- [ ] Can edit product type
- [ ] Can delete product type
- [ ] Can manage sizes
- [ ] Can add size
- [ ] Can edit size
- [ ] Can delete size

---

## 📊 **Performance** (10 minutes)

- [ ] Page load time < 3 seconds
- [ ] Upload speed acceptable
- [ ] Images load fast
- [ ] No console errors
- [ ] Mobile responsive

---

## 🔍 **Final Verification**

### URLs Working:
- [ ] `http://YOUR_VPS_IP` or `https://YOUR_DOMAIN.com`
- [ ] `https://YOUR_DOMAIN.com/admin`
- [ ] API endpoints responding

### Services Running:
```bash
pm2 status              # Backend should be 'online'
sudo systemctl status nginx         # Should be 'active (running)'
sudo systemctl status postgresql    # Should be 'active (running)'
```

### Logs Clean:
```bash
pm2 logs --lines 20     # No errors
sudo tail -20 /var/log/nginx/error.log  # No critical errors
```

---

## 📝 **Post-Deployment**

- [ ] Documentation updated with live URLs
- [ ] Team notified
- [ ] Credentials shared securely
- [ ] Monitoring setup
- [ ] Backup tested and verified

---

## 🚀 **Quick Test Script**

Run these commands to verify everything:

```bash
# Check services
pm2 status
sudo systemctl status nginx
sudo systemctl status postgresql

# Check disk space
df -h

# Check memory
free -h

# Test backend API
curl http://localhost:5000/api/sizes

# Check Nginx config
sudo nginx -t

# View recent logs
pm2 logs --lines 50
```

---

## ⏱️ **Total Estimated Time**

- **Without SSL:** ~2 hours
- **With SSL:** ~2.5 hours

---

## 🎯 **Critical Items** (Must Do)

1. ✅ Change admin password from default
2. ✅ Use strong database password
3. ✅ Enable firewall
4. ✅ Setup backups
5. ✅ Test upload functionality
6. ✅ Test admin panel

---

## 📞 **If Something Goes Wrong**

### Check These First:
1. PM2 logs: `pm2 logs`
2. Nginx error log: `sudo tail -f /var/log/nginx/error.log`
3. PostgreSQL status: `sudo systemctl status postgresql`
4. Firewall status: `sudo ufw status`

### Common Issues:
- **Port already in use:** Kill process or use different port
- **Permission denied:** Check file/folder permissions
- **Database connection failed:** Verify credentials in `.env`
- **Nginx 502 error:** Backend not running (check PM2)
- **Upload failed:** Check uploads folder permissions

---

## 📖 **Documentation Files**

- **Main Guide:** `HOSTINGER_VPS_DEPLOYMENT_GUIDE.md`
- **This Checklist:** `DEPLOYMENT_CHECKLIST.md`
- **Admin Guide:** `ADMIN_PANEL_GUIDE.md`
- **Product Types:** `PRODUCT_TYPE_ADMIN_SUMMARY.md`

---

## ✅ **Deployment Status**

### Before Deployment:
```
Application Status: ❌ Not Deployed
Environment: Local Development
Access: localhost only
```

### After Deployment:
```
Application Status: ✅ Live
Environment: Production (Hostinger VPS)
Access: Public (via IP or domain)
SSL: ✅ Enabled (if domain)
Backups: ✅ Automated
Monitoring: ✅ Active
```

---

**🎉 Ready to deploy? Follow the main guide and check off items as you go!** 🚀

