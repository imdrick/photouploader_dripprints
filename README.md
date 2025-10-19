# 📸 DripPrints - Photo Upload & Management System

A modern, full-stack web application for managing photo printing orders with an integrated admin panel.

![Version](https://img.shields.io/badge/version-3.0.0-blue.svg)
![Node](https://img.shields.io/badge/node-18.x-green.svg)
![React](https://img.shields.io/badge/react-18.x-blue.svg)
![PostgreSQL](https://img.shields.io/badge/postgresql-14+-blue.svg)

---

## ✨ **Features**

### **Customer Features:**
- 📤 **Drag & Drop Upload** - Upload multiple photos with ease
- 🎨 **Photo Enhancement** - Adjust brightness, contrast, saturation, and sharpness
- 📁 **Session Management** - Organize uploads into folders
- 🔗 **Share Links** - Share session links for collaborative management
- 📱 **Mobile Friendly** - Fully responsive design
- ⚡ **Fast Uploads** - Parallel upload with progress tracking
- 🖼️ **Real-time Preview** - See photos instantly after upload

### **Admin Features:**
- 📊 **Dashboard** - View statistics and manage all orders
- 📦 **ZIP Download** - Download customer photos as ZIP files
- 🏷️ **Product Type Management** - Add and manage product types (Canvas, Metal, etc.)
- 📏 **Size Management** - Configure print sizes for each product type
- 🔍 **Filter & Search** - Find orders by date and criteria
- 📈 **Statistics** - Track total folders, photos, and storage
- 🗑️ **Bulk Operations** - Delete multiple folders at once

---

## 🛠️ **Tech Stack**

### **Backend:**
- **Runtime:** Node.js 18.x
- **Framework:** Express.js
- **Database:** PostgreSQL 14+
- **File Upload:** Multer
- **Process Manager:** PM2

### **Frontend:**
- **Framework:** React 18.x
- **Styling:** Tailwind CSS
- **HTTP Client:** Axios
- **Image Processing:** Canvas API

### **Infrastructure:**
- **Web Server:** Nginx
- **SSL:** Let's Encrypt (Certbot)
- **Hosting:** Hostinger VPS (or any Linux VPS)

---

## 📋 **Prerequisites**

- Node.js 18.x or higher
- PostgreSQL 14 or higher
- npm or yarn
- Git (for version control)

---

## 🚀 **Quick Start (Local Development)**

### **1. Clone Repository**

```bash
git clone <repository-url>
cd photouploadv3
```

### **2. Setup Database**

```bash
# Create PostgreSQL database
createdb dripprints_db

# Run schema
psql -d dripprints_db -f backend/database/schema.sql

# Run migrations
psql -d dripprints_db -f backend/database/migrate_product_types.sql
```

### **3. Setup Backend**

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your database credentials
nano .env

# Start development server
npm run dev
```

### **4. Setup Frontend**

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

### **5. Access Application**

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000
- **Admin Panel:** http://localhost:3000/admin

**Default Admin Credentials:**
- Username: `admin`
- Password: `piahendrick10`

---

## 📦 **Deployment**

### **Choose Your Deployment Guide:**

| Guide | Best For | Time Required |
|-------|----------|---------------|
| [Quick Start](DEPLOYMENT_QUICK_START.md) | Experienced developers | ~2 hours |
| [Complete Guide](HOSTINGER_VPS_DEPLOYMENT_GUIDE.md) | First-time VPS users | ~2.5 hours |
| [Checklist](DEPLOYMENT_CHECKLIST.md) | Systematic approach | Self-paced |
| [Troubleshooting](VPS_TROUBLESHOOTING.md) | Problem solving | As needed |

**Also See:**
- [Deployment Overview](DEPLOYMENT_OVERVIEW.md) - Choose the right guide for you

---

## 📚 **Documentation**

### **User Guides:**
- [Admin Panel Guide](ADMIN_PANEL_GUIDE.md) - Complete admin features
- [Admin Quick Start](ADMIN_QUICK_START.md) - Quick admin overview
- [Adding Sizes Guide](ADMIN_ADD_SIZES_GUIDE.md) - How to add print sizes
- [Product Types Guide](ADMIN_PRODUCT_TYPE_QUICK_GUIDE.md) - Managing product types

### **Technical Documentation:**
- [Project Structure](PROJECT_STRUCTURE.md) - File organization
- [Overview](OVERVIEW.md) - System architecture
- [Product Types Setup](PRODUCT_TYPES_SETUP.md) - Database schema for products
- [Mobile Improvements](MOBILE_IMPROVEMENTS.md) - Mobile optimizations
- [New Features](NEW_FEATURES.md) - Latest additions

### **Deployment Guides:**
- [Deployment Overview](DEPLOYMENT_OVERVIEW.md) - Choose your path
- [Quick Start](DEPLOYMENT_QUICK_START.md) - Fast deployment
- [Complete Guide](HOSTINGER_VPS_DEPLOYMENT_GUIDE.md) - Detailed steps
- [Checklist](DEPLOYMENT_CHECKLIST.md) - Organized approach
- [Troubleshooting](VPS_TROUBLESHOOTING.md) - Fix common issues

---

## 🔧 **Configuration**

### **Backend Environment Variables (.env)**

```env
# Server
PORT=5000
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=dripprints_db
DB_USER=postgres
DB_PASSWORD=your_password

# Security
SESSION_SECRET=your-secret-key

# CORS
CORS_ORIGIN=http://localhost:3000

# Upload Settings
MAX_FILE_SIZE=100mb
MAX_FILES=1000
```

### **Frontend Environment Variables**

**Development (.env):**
```env
REACT_APP_API_URL=http://localhost:5000/api
```

**Production (.env.production):**
```env
REACT_APP_API_URL=https://your-domain.com/api
```

---

## 🎯 **Usage**

### **Customer Flow:**

1. **Fill Form:**
   - Enter name, email, phone
   - Select print size
   - Enter quantity

2. **Upload Photos:**
   - Drag & drop or click to select
   - Upload multiple photos
   - Track upload progress

3. **Manage Photos:**
   - Click photos to edit
   - Enhance with filters
   - Delete unwanted photos

4. **Get Share Link:**
   - Copy link after upload
   - Share with others
   - Manage photos together

### **Admin Flow:**

1. **Access Admin Panel:**
   - Go to `/admin`
   - Login with credentials

2. **View Dashboard:**
   - See statistics
   - Browse all folders
   - Filter by date

3. **Manage Orders:**
   - Preview photos
   - Download as ZIP
   - Bulk delete

4. **Configure System:**
   - Add product types
   - Manage print sizes
   - Organize offerings

---

## 🏗️ **Project Structure**

```
photouploadv3/
├── backend/
│   ├── database/          # Database schemas and migrations
│   ├── middleware/        # Express middleware
│   ├── routes/           # API routes
│   ├── scripts/          # Utility scripts
│   ├── uploads/          # User uploaded photos
│   ├── server.js         # Main server file
│   └── .env              # Environment variables
│
├── frontend/
│   ├── public/           # Static assets
│   ├── src/
│   │   ├── api/         # API client
│   │   ├── components/  # React components
│   │   ├── App.jsx      # Main app component
│   │   └── config.js    # Frontend config
│   └── build/           # Production build
│
├── docs/                # Documentation files
│   ├── DEPLOYMENT_*.md
│   ├── ADMIN_*.md
│   └── *.md
│
└── README.md           # This file
```

---

## 🔐 **Security**

### **Best Practices Implemented:**

- ✅ **Environment Variables** - Sensitive data not in code
- ✅ **Input Validation** - All user inputs validated
- ✅ **File Type Checking** - Only images allowed
- ✅ **Rate Limiting** - Prevent abuse
- ✅ **SQL Injection Protection** - Parameterized queries
- ✅ **CORS Configuration** - Controlled access
- ✅ **File Size Limits** - Prevent large uploads
- ✅ **Secure Headers** - Helmet.js middleware

### **For Production:**

- Change default admin password
- Use strong database passwords
- Enable firewall (UFW)
- Install SSL certificate
- Regular security updates
- Configure backups

---

## 🧪 **Testing**

### **Manual Testing:**

```bash
# Backend API test
curl http://localhost:5000/api/sizes

# Health check
curl http://localhost:5000/api/health
```

### **Features to Test:**

- [ ] User form submission
- [ ] Photo upload (single & multiple)
- [ ] Photo enhancement
- [ ] Photo deletion
- [ ] Folder management
- [ ] Admin login
- [ ] Admin dashboard
- [ ] ZIP download
- [ ] Product type management
- [ ] Size management

---

## 🐛 **Common Issues**

### **Port already in use:**
```bash
# Kill process on port 5000
npx kill-port 5000
```

### **Database connection failed:**
```bash
# Check PostgreSQL is running
pg_isready

# Verify credentials in .env
```

### **Upload fails:**
```bash
# Check uploads directory permissions
chmod 755 backend/uploads
```

**For more issues, see:** [VPS_TROUBLESHOOTING.md](VPS_TROUBLESHOOTING.md)

---

## 📈 **Roadmap**

### **Version 4.0 (Planned):**
- [ ] Cloudflare R2 integration
- [ ] Payment gateway integration
- [ ] Email notifications
- [ ] Order tracking
- [ ] Advanced analytics
- [ ] Multi-language support
- [ ] Dark mode

---

## 🤝 **Contributing**

### **To contribute:**

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

---

## 📝 **License**

This project is proprietary software. All rights reserved.

---

## 👥 **Team**

- **Developer:** [Your Name]
- **Client:** DripPrints
- **Support:** [Contact Email]

---

## 📞 **Support**

### **Documentation:**
- Check [DEPLOYMENT_OVERVIEW.md](DEPLOYMENT_OVERVIEW.md) for deployment help
- See [VPS_TROUBLESHOOTING.md](VPS_TROUBLESHOOTING.md) for common issues
- Read [ADMIN_PANEL_GUIDE.md](ADMIN_PANEL_GUIDE.md) for admin help

### **Contact:**
- **Issues:** Open a GitHub issue
- **Email:** support@dripprints.com
- **Hosting Support:** Hostinger support team

---

## 🎉 **Acknowledgments**

- Built with ❤️ for DripPrints
- React team for amazing framework
- Express.js for simple backend
- PostgreSQL for reliable database
- Hostinger for VPS hosting

---

## 📊 **Stats**

- **Total Components:** 25+
- **API Endpoints:** 30+
- **Database Tables:** 7
- **Supported File Types:** JPEG, PNG, GIF, HEIC, WebP
- **Max Upload Size:** 100MB per file
- **Max Files:** 1000 per session
- **Mobile Upload Timeout:** 60 minutes
- **Parallel Uploads:** 5 simultaneous

---

## 🚀 **Quick Commands**

### **Development:**
```bash
# Start backend
cd backend && npm run dev

# Start frontend
cd frontend && npm start

# Run both (from root)
npm run dev
```

### **Production:**
```bash
# Build frontend
cd frontend && npm run build

# Start backend with PM2
pm2 start backend/server.js --name dripprints-backend

# View logs
pm2 logs dripprints-backend
```

### **Database:**
```bash
# Backup database
pg_dump dripprints_db > backup.sql

# Restore database
psql dripprints_db < backup.sql

# Connect to database
psql -d dripprints_db
```

---

## ✅ **Quick Checklist**

### **Before Development:**
- [ ] PostgreSQL installed
- [ ] Node.js 18+ installed
- [ ] Database created
- [ ] .env files configured

### **Before Deployment:**
- [ ] Code tested locally
- [ ] Database migrations ready
- [ ] Environment variables set
- [ ] Admin password changed

### **After Deployment:**
- [ ] Application accessible
- [ ] SSL certificate installed
- [ ] Backups configured
- [ ] Monitoring setup

---

**🎉 Thank you for using DripPrints Photo Management System!** 📸

**Need help?** Check out our [documentation](DEPLOYMENT_OVERVIEW.md) or [troubleshooting guide](VPS_TROUBLESHOOTING.md).

---

**Made with 💖 by the DripPrints Team** | **Version 3.0.0** | **Last Updated: 2024**
