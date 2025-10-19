# 🚀 Admin Panel Quick Start

## ⚡ 3-Step Setup

### Step 1: Create Admin Table in Database

Open **pgAdmin** and run this SQL:

```sql
CREATE TABLE IF NOT EXISTS admins (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP
);

INSERT INTO admins (username, password) VALUES
    ('admin', 'piahendrick10')
ON CONFLICT (username) DO NOTHING;

SELECT * FROM admins;
```

**Or** execute the file: `backend/database/create_admin.sql`

---

### Step 2: Backend Ready ✅

Backend is already running with admin routes enabled!

If not running, start it:
```bash
cd backend
npm run dev
```

---

### Step 3: Access Admin Panel

1. Open browser
2. Go to: **`http://localhost:3000/admin`**
3. Login with:
   - **Username:** `admin`
   - **Password:** `piahendrick10`

---

## 🎯 That's It!

You now have a fully functional admin panel with:

✅ **Dashboard Statistics** - Total folders, photos, size  
✅ **Folder Management** - View, download, delete folders  
✅ **Date Filtering** - Find folders by date range  
✅ **Bulk Delete** - Delete multiple folders at once  
✅ **ZIP Downloads** - Export folders as ZIP files  
✅ **Print Size Manager** - Add, edit, delete sizes  

---

## 📖 **Full Documentation**

See `ADMIN_PANEL_GUIDE.md` for complete feature list and API documentation.

---

## 🔐 **Login Info**

- **URL:** `http://localhost:3000/admin`
- **Username:** `admin`
- **Password:** `piahendrick10`

---

## 🎉 **Enjoy Your Admin Panel!**

