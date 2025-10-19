# 🪟 Windows Setup Guide for DripPrints

## PostgreSQL is Not Installed

You need PostgreSQL for the database. Here are your options:

## ✅ **Option 1: Install PostgreSQL (Recommended)**

### Step 1: Download PostgreSQL
1. Visit: https://www.postgresql.org/download/windows/
2. Click **"Download the installer"**
3. Download PostgreSQL 15 or 16 (latest stable)
4. Run the installer

### Step 2: Installation Settings
- **Password**: Set a password for `postgres` user (remember this!)
- **Port**: Keep default `5432`
- **Locale**: Keep default
- **Install Everything**: Yes (including pgAdmin, command line tools)

### Step 3: After Installation

Open **Command Prompt** or **PowerShell** as Administrator and run:

```bash
# Test if PostgreSQL is installed
"C:\Program Files\PostgreSQL\15\bin\psql.exe" --version

# If that works, add to PATH (makes it easier):
# Windows 10/11: Search "Environment Variables" → Edit PATH → Add:
# C:\Program Files\PostgreSQL\15\bin
```

### Step 4: Create Database

**Method A - Using pgAdmin (GUI - Easiest):**
1. Open **pgAdmin 4** (installed with PostgreSQL)
2. Enter your master password
3. Expand **Servers** → **PostgreSQL 15**
4. Right-click **Databases** → **Create** → **Database**
5. Name: `dripprints`
6. Owner: `postgres`
7. Click **Save**
8. Right-click `dripprints` database → **Query Tool**
9. Open file: `backend\database\schema.sql`
10. Click **Execute** (▶️ button)

**Method B - Using Command Line:**
```bash
# Navigate to PostgreSQL bin folder
cd "C:\Program Files\PostgreSQL\15\bin"

# Create database
.\psql -U postgres -c "CREATE DATABASE dripprints;"

# Load schema
.\psql -U postgres -d dripprints -f "C:\Users\Drick\Desktop\photouploadv3\backend\database\schema.sql"
```

### Step 5: Update Backend Configuration

Edit `backend\.env` with your PostgreSQL password:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=dripprints
DB_USER=postgres
DB_PASSWORD=YOUR_PASSWORD_HERE
```

---

## ✅ **Option 2: Use SQLite (Alternative - No Installation)**

If you want to skip PostgreSQL installation for now, I can help you switch to SQLite (simpler, file-based database).

**Pros:**
- No installation needed
- Just works
- Good for development

**Cons:**
- Not as robust as PostgreSQL
- Need to switch to PostgreSQL for production

Let me know if you want this option!

---

## ✅ **Option 3: Use Docker (If you have Docker Desktop)**

```bash
# Pull PostgreSQL image
docker pull postgres:15

# Run PostgreSQL container
docker run --name dripprints-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=dripprints -p 5432:5432 -d postgres:15

# Database is now running on localhost:5432!
```

---

## 🚀 **After Database Setup**

Continue with the regular setup:

```bash
# Backend
cd backend
npm install
npm run dev

# Frontend (new terminal)
cd frontend
npm install
npm start
```

---

## 🆘 **Still Having Issues?**

### Check if PostgreSQL is Running
```bash
# In Command Prompt
netstat -an | findstr "5432"
# Should show: TCP 0.0.0.0:5432 LISTENING
```

### Common Issues

**1. "Connection refused" error**
- PostgreSQL service isn't running
- Fix: Services → PostgreSQL → Start

**2. "Password authentication failed"**
- Wrong password in `.env`
- Fix: Update `DB_PASSWORD` in `backend\.env`

**3. "Port 5432 already in use"**
- Another database is running
- Fix: Stop other database or change port

---

## 📞 **Need Help?**

If you're stuck, let me know and I can:
1. Help troubleshoot PostgreSQL
2. Switch you to SQLite (easier)
3. Provide alternative solutions

