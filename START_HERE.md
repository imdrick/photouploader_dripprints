# 🎉 Welcome to DripPrints Photo Uploader!

## 🌟 What You've Got

A complete, production-ready photo upload application with:

✅ **Mobile-first React frontend** with drag-and-drop uploads  
✅ **Node.js backend API** with PostgreSQL database  
✅ **Photo editing** with real-time filters  
✅ **Session management** with persistence  
✅ **Production deployment configs** for VPS  
✅ **Comprehensive documentation** and guides  

## 🚦 Quick Start (5 Minutes)

### 1. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend (open new terminal)
cd frontend
npm install
```

### 2. Setup Database

```bash
# Create database
createdb dripprints

# Run schema
cd backend
psql -U postgres -d dripprints -f database/schema.sql
```

### 3. Configure (Optional - defaults work!)

Backend is pre-configured with:
- PostgreSQL: `localhost:5432`
- Database: `dripprints`
- Username: `postgres`
- Password: `postgres`

If your setup is different, edit `backend/.env`

### 4. Start Everything

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

### 5. Test It! 🎊

1. Open http://localhost:3000
2. Enter name: "Test User"
3. Select print size
4. Upload photos
5. Edit, manage, submit!

## 📚 Documentation Guide

Start with these in order:

1. **[QUICKSTART.md](QUICKSTART.md)** ← Start here for local setup
2. **[README.md](README.md)** ← Full feature documentation
3. **[PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md)** ← Understand the architecture
4. **[DEPLOYMENT.md](DEPLOYMENT.md)** ← Deploy to production VPS

## 🎯 What Works Right Now

### User Features
- ✅ User registration (name, size, quantity)
- ✅ Drag-and-drop photo upload
- ✅ Multiple file selection
- ✅ Photo compression before upload
- ✅ Live thumbnail gallery
- ✅ Delete photos
- ✅ Edit photos (brightness, contrast, saturation, sharpen)
- ✅ Swipe navigation on mobile
- ✅ Terms & conditions agreement
- ✅ Upload progress tracking
- ✅ Session persistence (resume after refresh)

### Technical Features
- ✅ RESTful API with Express
- ✅ PostgreSQL database
- ✅ File upload with Multer
- ✅ Session management
- ✅ Dynamic print sizes
- ✅ Order tracking
- ✅ Rate limiting
- ✅ Security headers
- ✅ Lazy loading
- ✅ Virtualized lists (handles 1000+ photos)

## 🏗️ Project Structure

```
photouploadv3/
├── backend/          # Node.js + Express API
│   ├── database/     # PostgreSQL setup
│   ├── routes/       # API endpoints
│   └── uploads/      # File storage
│
├── frontend/         # React + Tailwind UI
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── api/         # API client
│   │   └── utils/       # Helper functions
│   └── public/
│
└── deploy/           # Production configs
    ├── nginx.conf    # Nginx setup
    └── ecosystem.config.js  # PM2 config
```

## 🎨 Key Features Explained

### 1. Mobile-First Design
- Touch-optimized UI
- Swipe gestures
- Responsive breakpoints
- Fixed bottom buttons

### 2. Session Management
- Each user gets unique session ID
- Session persists in localStorage
- Can resume after page refresh
- Auto-cleanup after 7 days

### 3. Photo Upload
- Drag & drop support
- Multiple file selection
- Client-side compression (saves bandwidth)
- Progress tracking
- File validation

### 4. Photo Gallery
- Virtualized list (smooth with 1000+ photos)
- Lazy loading thumbnails
- Delete individual photos
- Click to edit

### 5. Photo Editor
- Real-time preview
- Brightness adjustment
- Contrast control
- Saturation slider
- Sharpen filter
- Swipe between photos
- Save changes

## 🔧 Configuration

### Change File Size Limit
Edit `backend/.env`:
```env
MAX_FILE_SIZE=20971520  # 20MB
```

### Change API URL
Edit `frontend/.env`:
```env
REACT_APP_API_URL=http://your-server:5000/api
```

### Add/Edit Print Sizes
Use the API or edit database:
```sql
INSERT INTO sizes (label, display_order) VALUES ('6R Size', 6);
```

## 🚀 Deploy to Production

### Quick Deploy (Automated)
```bash
# On your VPS
cd /tmp
wget https://your-repo/deploy/setup-vps.sh
chmod +x setup-vps.sh
./setup-vps.sh
```

### Manual Deploy
Follow detailed guide: [DEPLOYMENT.md](DEPLOYMENT.md)

## 🛠️ Common Tasks

### Add New Print Size
```bash
curl -X POST http://localhost:5000/api/sizes \
  -H "Content-Type: application/json" \
  -d '{"label":"Custom Size","displayOrder":10}'
```

### List All Photos for Session
```bash
curl http://localhost:5000/api/list/YOUR_SESSION_ID
```

### Clean Old Sessions
```bash
cd backend
node cleanup.js
```

### Backup Database
```bash
pg_dump -U postgres dripprints > backup.sql
```

## 📱 Test on Mobile

1. Find your computer's IP address
   - Windows: `ipconfig`
   - Mac/Linux: `ifconfig`

2. Update frontend/.env:
   ```env
   REACT_APP_API_URL=http://YOUR_IP:5000/api
   ```

3. Restart frontend

4. On your phone, open: `http://YOUR_IP:3000`

## 🐛 Troubleshooting

### Backend won't start
```bash
# Check PostgreSQL
sudo systemctl status postgresql

# Check database exists
psql -l | grep dripprints
```

### Frontend can't connect
- Verify backend is running on port 5000
- Check `REACT_APP_API_URL` in `frontend/.env`
- Check CORS settings in `backend/server.js`

### Photos not uploading
- Check `backend/uploads/` directory exists
- Verify file size limits
- Check browser console for errors

## 🎓 Learning Resources

### API Examples
See `backend/README.md` for all endpoints

### Component Documentation
See `frontend/README.md` for component details

### Database Schema
See `backend/database/schema.sql`

## 🔮 Future Enhancements

Ready to add:
- [ ] Cloudflare R2 storage (S3-compatible)
- [ ] Admin dashboard
- [ ] Email notifications
- [ ] Payment integration
- [ ] Multi-language support
- [ ] Mobile app version

## 💬 Need Help?

1. Check the relevant README files
2. Review troubleshooting sections
3. Check server logs:
   ```bash
   # Backend logs
   cd backend
   npm run dev
   
   # Frontend logs
   cd frontend
   npm start
   ```

## 🎉 You're All Set!

Everything is built and ready to go. Start with the Quick Start above, then explore the documentation.

**Questions? Issues? Ideas?**
- Check [README.md](README.md) for detailed docs
- Review [QUICKSTART.md](QUICKSTART.md) for setup
- See [DEPLOYMENT.md](DEPLOYMENT.md) for production

---

**Happy Building! 🚀**

Built with ❤️ for DripPrints

