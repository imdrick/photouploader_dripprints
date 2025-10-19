# ⚡ Quick Start Guide

Get DripPrints running locally in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- PostgreSQL 15+ installed and running
- Terminal/Command Prompt

## 🚀 Setup in 5 Steps

### 1️⃣ Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend (in new terminal)
cd frontend
npm install
```

### 2️⃣ Setup Database

```bash
# Create database
createdb dripprints

# Or using psql
psql -U postgres -c "CREATE DATABASE dripprints;"

# Run schema
cd backend
psql -U postgres -d dripprints -f database/schema.sql
```

### 3️⃣ Configure Environment

**Backend** - Create `backend/.env`:
```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=dripprints
DB_USER=postgres
DB_PASSWORD=your_password

MAX_FILE_SIZE=10485760
UPLOAD_DIR=./uploads
```

**Frontend** - Create `frontend/.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 4️⃣ Start Backend

```bash
cd backend
npm run dev
```

Backend runs at: http://localhost:5000

### 5️⃣ Start Frontend

```bash
cd frontend
npm start
```

Frontend runs at: http://localhost:3000

## ✅ Test It Out!

1. Open http://localhost:3000
2. Enter your name: "Test User"
3. Select print size: "Instax Mini"
4. Enter quantity: "10"
5. Click "Continue to Upload"
6. Drag & drop or select photos
7. Click "Upload X Photo(s)"
8. Accept terms
9. Watch your photos upload!

## 🎯 What's Working?

- ✅ User registration with session management
- ✅ Multiple photo upload with drag-and-drop
- ✅ Photo preview with lazy loading
- ✅ Photo editing (brightness, contrast, saturation, sharpen)
- ✅ Swipe navigation on mobile
- ✅ Terms & conditions modal
- ✅ Upload progress tracking
- ✅ Success confirmation
- ✅ Session persistence (refresh page and continue)

## 📱 Test on Mobile

1. Find your local IP: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
2. Update `frontend/.env`: `REACT_APP_API_URL=http://YOUR_IP:5000/api`
3. Restart frontend: `npm start`
4. Open `http://YOUR_IP:3000` on your phone
5. Test swipe gestures, touch interactions!

## 🔧 Common Issues

### Database connection error
```bash
# Check PostgreSQL is running
# Windows: Check Services
# Mac: brew services list
# Linux: sudo systemctl status postgresql

# Verify credentials in backend/.env
```

### Port already in use
```bash
# Backend (port 5000)
# Windows: netstat -ano | findstr :5000
# Mac/Linux: lsof -i :5000

# Frontend (port 3000)
# React will offer to use a different port
```

### Photos not displaying
- Check `backend/uploads/` directory exists
- Verify CORS is enabled in `backend/server.js`
- Check browser console for errors

## 📚 Next Steps

- Read [README.md](README.md) for full documentation
- Read [DEPLOYMENT.md](DEPLOYMENT.md) for production setup
- Customize print sizes in database
- Add your branding to the UI

## 🆘 Need Help?

- Check logs in terminal
- Open browser DevTools (F12)
- Review `backend/server.js` and `frontend/src/App.jsx`
- Create an issue on GitHub

---

**Happy coding! 🎉**

