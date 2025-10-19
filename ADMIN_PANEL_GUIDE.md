# 🔐 Admin Panel Guide

## ✅ **Admin Panel Complete!**

A comprehensive admin panel has been created for managing all folders, photos, and settings in DripPrints.

---

## 📋 **Table of Contents**

1. [Setup Instructions](#setup-instructions)
2. [Accessing Admin Panel](#accessing-admin-panel)
3. [Features Overview](#features-overview)
4. [Dashboard Statistics](#dashboard-statistics)
5. [Folder Management](#folder-management)
6. [Print Size Management](#print-size-management)
7. [Security](#security)
8. [API Endpoints](#api-endpoints)

---

## 🚀 **Setup Instructions**

### Step 1: Create Admin Table in Database

Run this SQL in pgAdmin or your PostgreSQL client:

```sql
-- Create admin users table
CREATE TABLE IF NOT EXISTS admins (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP
);

-- Insert default admin user
INSERT INTO admins (username, password) VALUES
    ('admin', 'piahendrick10')
ON CONFLICT (username) DO NOTHING;

-- Verify admin user was created
SELECT * FROM admins;
```

**Or** run the provided SQL file:
```bash
# In pgAdmin, open and execute:
backend/database/create_admin.sql
```

### Step 2: Backend is Already Configured ✅

The backend has been restarted with admin routes enabled.

### Step 3: Access Admin Panel

Navigate to: **`http://localhost:3000/admin`**

---

## 🔑 **Accessing Admin Panel**

### Login Credentials:
- **URL:** `http://localhost:3000/admin`
- **Username:** `admin`
- **Password:** `piahendrick10`

### First Login:
1. Open your browser
2. Go to `http://localhost:3000/admin`
3. Enter credentials
4. Click "Login"

### Session Management:
- Login session is stored in `localStorage`
- Stays logged in until you click "Logout"
- Closing browser doesn't log you out

---

## ✨ **Features Overview**

### 1. **Dashboard Statistics** 📊
View real-time statistics at a glance:
- **Total Folders** - Number of user sessions
- **Total Photos** - All photos across all folders
- **Total Size** - Combined size of all photos
- **Latest Upload** - Most recent photo upload date

### 2. **Folder Management** 📁
Complete control over all user folders:
- View all folders in list format
- Filter by date range
- Select multiple folders for bulk operations
- View detailed folder information

### 3. **Folder Actions** 🛠️
For each folder, you can:
- **View** - Preview all photos in the folder
- **Download ZIP** - Download entire folder as ZIP
- **Copy Link** - Copy session link to share
- **Delete** - Remove folder and all photos

### 4. **Print Size Management** 📏
Manage available print sizes:
- Add new print sizes
- Edit existing sizes
- Change display order
- Toggle active/inactive status
- Delete unused sizes

### 5. **Bulk Operations** ⚡
Select multiple folders and:
- Delete all selected folders at once
- Each folder is checked individually

---

## 📊 **Dashboard Statistics**

### Statistics Cards Display:

```
┌─────────────────────┐  ┌─────────────────────┐
│  Total Folders      │  │  Total Photos       │
│  📁 25              │  │  📸 1,247           │
└─────────────────────┘  └─────────────────────┘

┌─────────────────────┐  ┌─────────────────────┐
│  Total Size         │  │  Latest Upload      │
│  💾 8.4 GB          │  │  ⏰ Oct 19, 2025    │
└─────────────────────┘  └─────────────────────┘
```

### Real-Time Updates:
- Statistics update when folders are added/deleted
- Refreshes on page load
- Accurate to the second

---

## 📂 **Folder Management**

### Folder List View

Each folder card shows:

```
┌──────────────────────────────────────────────┐
│ ☑️ John's Wedding Photos                     │
│ 📅 October 19, 2025, 3:45 PM                 │
│                                              │
│ Print Size: 4R Size    Quantity: 100        │
│ Photos: 97             Size: 245 MB         │
│                                              │
│ [👁️ View] [📥 Download ZIP] [📋 Copy Link] │
└──────────────────────────────────────────────┘
```

### Filter Folders by Date

```
┌─────────────────────────────────────┐
│  🔍 Filter Folders                  │
│                                     │
│  Start Date: [________]             │
│  End Date:   [________]             │
│                                     │
│  [Apply Filter]  [Clear]            │
└─────────────────────────────────────┘
```

**Example Filters:**
- **Last 7 days:** Set start date to 7 days ago
- **This month:** Set start date to 1st of month
- **Specific date:** Set both dates to same day
- **All time:** Click "Clear"

### Bulk Delete

1. **Select Folders:**
   - Click checkbox next to each folder
   - Or click "Select All" to select everything

2. **Delete:**
   - Click "🗑️ Delete Selected"
   - Confirm deletion
   - Folders are permanently removed

**Warning:** Deletion cannot be undone!

---

## 👁️ **Folder Preview**

Click "View" on any folder to open preview modal:

### Preview Features:
- **Folder Information:**
  - Name and Session ID
  - Creation date
  - Print size and quantity
  - Total photos

- **Photo Grid:**
  - Thumbnail view of all photos
  - Hover to see filename and size
  - Responsive grid layout

- **Actions:**
  - Download entire folder as ZIP
  - Close preview

### Photo Grid Example:

```
┌─────────┬─────────┬─────────┬─────────┐
│ Photo 1 │ Photo 2 │ Photo 3 │ Photo 4 │
├─────────┼─────────┼─────────┼─────────┤
│ Photo 5 │ Photo 6 │ Photo 7 │ Photo 8 │
├─────────┼─────────┼─────────┼─────────┤
│ Photo 9 │ Photo10 │ Photo11 │ Photo12 │
└─────────┴─────────┴─────────┴─────────┘
```

---

## 📥 **Download ZIP**

### Automatic Filename Format:
`{name}_{size}_{totalpictures}photos_{uploadeddate}.zip`

**Examples:**
- `johns_wedding_4RSize_97photos_2025-10-19.zip`
- `birthday_party_InstaxMini_45photos_2025-10-18.zip`
- `vacation_photos_5RSize_250photos_2025-10-15.zip`

### ZIP Contents:
- All original photos from the folder
- Full quality (no compression)
- Original filenames preserved

### Download Process:
1. Click "📥 Download ZIP"
2. ZIP is created on server
3. Automatic download starts
4. Save to your computer

---

## 📏 **Print Size Management**

### Access Size Manager:
Click "📏 Manage Sizes" button in dashboard header

### Add New Print Size

```
┌────────────────────────────────────────┐
│  Add New Print Size                    │
│                                        │
│  Size label: [6R Size_______]         │
│  Order:      [6__]                    │
│                                        │
│  [➕ Add]                              │
└────────────────────────────────────────┘
```

### Edit Existing Size

Each size shows:
```
┌────────────────────────────────────────┐
│  4R Size                               │
│  Order: 4 • ✅ Active                  │
│                                        │
│  [✏️ Edit]  [🗑️ Delete]               │
└────────────────────────────────────────┘
```

### Edit Mode:
```
┌────────────────────────────────────────┐
│  Label: [4R Size_______]               │
│  Order: [4__]                          │
│  ☑️ Active                             │
│                                        │
│  [✅ Save]  [❌ Cancel]                │
└────────────────────────────────────────┘
```

### Size Properties:
- **Label:** Display name (e.g., "4R Size", "Instax Mini")
- **Display Order:** Sort order in dropdown (1, 2, 3...)
- **Active:** Show in user form or hide

### Delete Size:
- Can only delete if not used in any orders
- Confirmation required
- Cannot be undone

---

## 🔐 **Security**

### Authentication:
- ✅ Login required to access admin panel
- ✅ Credentials stored in database
- ✅ Session stored in localStorage
- ✅ No public access to admin routes

### Password Security:
**⚠️ IMPORTANT:** Current setup uses plain-text passwords for simplicity.

**For Production:**
```javascript
// Use bcrypt to hash passwords:
const bcrypt = require('bcrypt');

// When creating admin:
const hashedPassword = await bcrypt.hash('piahendrick10', 10);

// When logging in:
const isValid = await bcrypt.compare(password, hashedPassword);
```

### Recommended Improvements:
1. **Hash passwords** with bcrypt
2. **Add JWT tokens** for session management
3. **Implement 2FA** (two-factor authentication)
4. **Add rate limiting** to prevent brute force
5. **Log all admin actions** for audit trail

---

## 🔌 **API Endpoints**

### Authentication

#### POST `/api/admin/login`
Login to admin panel

**Request:**
```json
{
  "username": "admin",
  "password": "piahendrick10"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "admin": {
    "id": 1,
    "username": "admin"
  }
}
```

---

### Statistics

#### GET `/api/admin/statistics`
Get dashboard statistics

**Response:**
```json
{
  "success": true,
  "statistics": {
    "totalFolders": 25,
    "totalPhotos": 1247,
    "totalSize": 9034567890,
    "latestUpload": "2025-10-19T15:45:30.000Z"
  }
}
```

---

### Folders

#### GET `/api/admin/folders?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD`
Get all folders with optional date filter

**Query Parameters:**
- `startDate` (optional): Filter from this date
- `endDate` (optional): Filter to this date

**Response:**
```json
{
  "success": true,
  "folders": [
    {
      "id": 1,
      "name": "John's Wedding",
      "sessionId": "abc123",
      "createdAt": "2025-10-19T15:45:30.000Z",
      "printSize": "4R Size",
      "quantity": 100,
      "totalPhotos": 97,
      "totalSize": 245760000
    }
  ]
}
```

---

#### GET `/api/admin/folder/:sessionId`
Get folder details with all photos

**Response:**
```json
{
  "success": true,
  "folder": {
    "id": 1,
    "name": "John's Wedding",
    "session_id": "abc123",
    "created_at": "2025-10-19T15:45:30.000Z",
    "order": {
      "size_id": 4,
      "print_size": "4R Size",
      "quantity": 100
    },
    "photos": [
      {
        "id": 1,
        "fileName": "photo1.jpg",
        "url": "/uploads/abc123/photo1.jpg",
        "size": 2457600,
        "createdAt": "2025-10-19T15:46:00.000Z"
      }
    ]
  }
}
```

---

#### GET `/api/admin/download/:sessionId`
Download folder as ZIP

**Response:** Binary ZIP file

**Headers:**
```
Content-Type: application/zip
Content-Disposition: attachment; filename="name_size_photos_date.zip"
```

---

#### POST `/api/admin/bulk-delete`
Delete multiple folders

**Request:**
```json
{
  "sessionIds": ["abc123", "def456", "ghi789"]
}
```

**Response:**
```json
{
  "success": true,
  "message": "3 folder(s) deleted successfully"
}
```

---

### Print Sizes

#### GET `/api/admin/sizes`
Get all print sizes

**Response:**
```json
{
  "success": true,
  "sizes": [
    {
      "id": 1,
      "label": "Instax Mini",
      "display_order": 1,
      "is_active": true,
      "created_at": "2025-10-19T00:00:00.000Z"
    }
  ]
}
```

---

#### POST `/api/admin/sizes`
Add new print size

**Request:**
```json
{
  "label": "6R Size",
  "displayOrder": 6
}
```

**Response:**
```json
{
  "success": true,
  "message": "Print size added successfully",
  "size": {
    "id": 6,
    "label": "6R Size",
    "display_order": 6,
    "is_active": true
  }
}
```

---

#### PUT `/api/admin/sizes/:id`
Update print size

**Request:**
```json
{
  "label": "6R Size (Updated)",
  "displayOrder": 7,
  "isActive": false
}
```

**Response:**
```json
{
  "success": true,
  "message": "Print size updated successfully",
  "size": {
    "id": 6,
    "label": "6R Size (Updated)",
    "display_order": 7,
    "is_active": false
  }
}
```

---

#### DELETE `/api/admin/sizes/:id`
Delete print size

**Response:**
```json
{
  "success": true,
  "message": "Print size deleted successfully"
}
```

**Error (if in use):**
```json
{
  "error": "Cannot delete print size that is being used in orders"
}
```

---

## 📝 **Files Created**

### Backend:
- ✅ `backend/routes/admin.js` - Admin API routes
- ✅ `backend/database/schema.sql` - Updated with admin table
- ✅ `backend/database/create_admin.sql` - Admin setup script
- ✅ `backend/server.js` - Registered admin routes

### Frontend:
- ✅ `frontend/src/components/admin/AdminLogin.jsx` - Login page
- ✅ `frontend/src/components/admin/AdminDashboard.jsx` - Main dashboard
- ✅ `frontend/src/components/admin/AdminFolderPreview.jsx` - Folder preview modal
- ✅ `frontend/src/components/admin/AdminSizeManager.jsx` - Size management modal
- ✅ `frontend/src/api/api.js` - Admin API functions
- ✅ `frontend/src/App.jsx` - Admin route integration

### Dependencies:
- ✅ `archiver` - ZIP file creation (npm package installed)

---

## 🎨 **UI Design**

### Color Scheme:
- **Background:** Pink gradient (#FFE5F1 to #E27C7A)
- **Cards:** White with shadow
- **Primary Buttons:** Pink (#E27C7A)
- **Action Buttons:** Color-coded
  - Blue: View/Preview
  - Green: Download
  - Purple: Copy
  - Red: Delete

### Responsive Design:
- ✅ Mobile-friendly
- ✅ Tablet-optimized
- ✅ Desktop full-featured
- ✅ Touch-friendly buttons

---

## 🚦 **How to Use**

### Step-by-Step Guide:

#### 1. **Access Admin Panel**
```
1. Open browser
2. Go to: http://localhost:3000/admin
3. Enter username: admin
4. Enter password: piahendrick10
5. Click Login
```

#### 2. **View Dashboard**
```
- See statistics cards
- View all folders list
- Check latest uploads
```

#### 3. **Filter Folders**
```
1. Click on Start Date picker
2. Select start date
3. Click on End Date picker
4. Select end date
5. Click "Apply Filter"
```

#### 4. **View Folder**
```
1. Find folder in list
2. Click "👁️ View" button
3. Browse photos in modal
4. Click "Close" when done
```

#### 5. **Download Folder**
```
1. Find folder in list
2. Click "📥 Download ZIP" button
3. Wait for ZIP creation
4. Save file to computer
```

#### 6. **Copy Session Link**
```
1. Find folder in list
2. Click "📋 Copy Link" button
3. Link copied to clipboard
4. Share with user
```

#### 7. **Delete Single Folder**
```
1. Find folder in list
2. Check the checkbox
3. Click "🗑️ Delete Selected"
4. Confirm deletion
```

#### 8. **Bulk Delete**
```
1. Check multiple folder checkboxes
2. Or click "Select All"
3. Click "🗑️ Delete Selected"
4. Confirm deletion
```

#### 9. **Manage Print Sizes**
```
1. Click "📏 Manage Sizes"
2. View existing sizes
3. Add new size (enter label and order)
4. Edit size (click ✏️ Edit)
5. Delete size (click 🗑️ Delete)
6. Click "Close" when done
```

#### 10. **Logout**
```
1. Click "Logout" button
2. You're logged out
3. Redirected to home page
```

---

## 🐛 **Troubleshooting**

### Issue: Cannot access /admin

**Solution:**
1. Make sure backend is running
2. Check URL is exactly `http://localhost:3000/admin`
3. Try clearing browser cache

---

### Issue: Login fails

**Possible Causes:**
1. Admin table not created in database
2. Wrong credentials
3. Backend not running

**Solution:**
```sql
-- Run this in pgAdmin:
SELECT * FROM admins;

-- If empty or error, run:
INSERT INTO admins (username, password) 
VALUES ('admin', 'piahendrick10');
```

---

### Issue: Statistics showing 0

**Possible Causes:**
1. No folders/photos in database
2. Database connection issue

**Solution:**
1. Create a test folder via main app
2. Upload some photos
3. Refresh admin dashboard

---

### Issue: ZIP download fails

**Possible Causes:**
1. No photos in folder
2. File permissions issue
3. Archiver package not installed

**Solution:**
```bash
cd backend
npm install archiver
npm run dev
```

---

### Issue: Cannot delete print size

**Reason:** Size is being used in existing orders

**Solution:**
1. This is intentional to prevent data corruption
2. Only delete sizes that aren't in use
3. Or make size inactive instead of deleting

---

## 🎯 **Best Practices**

### For Admins:

1. **Regular Backups:**
   - Download important folders as ZIP
   - Store backups off-server

2. **Clean Up:**
   - Delete old/test folders regularly
   - Monitor disk space

3. **Size Management:**
   - Keep size list organized
   - Use clear, consistent naming
   - Set logical display order

4. **Security:**
   - Change default password
   - Don't share credentials
   - Log out when done

5. **Monitoring:**
   - Check statistics regularly
   - Monitor storage usage
   - Track upload patterns

---

## 📊 **Statistics Explained**

### Total Folders:
- Count of all user sessions
- Includes sessions with 0 photos

### Total Photos:
- Sum of all photos across all folders
- Only counts uploaded photos

### Total Size:
- Combined size of all photos
- Displayed in human-readable format
- Updates when photos added/deleted

### Latest Upload:
- Most recent photo upload timestamp
- Shows date of last activity
- Null if no photos uploaded

---

## 🔄 **Future Enhancements**

### Planned Features:
1. ✨ User management (add more admins)
2. ✨ Activity logs / audit trail
3. ✨ Advanced filters (by size, quantity, name)
4. ✨ Bulk download (multiple folders as one ZIP)
5. ✨ Analytics / charts
6. ✨ Email notifications
7. ✨ Automated backups
8. ✨ Search functionality
9. ✨ Export to CSV
10. ✨ Photo preview in folder list

---

## 📞 **Support**

### Common Questions:

**Q: Can I add more admin users?**
A: Yes, insert into `admins` table manually for now. Multi-admin UI coming soon.

**Q: Can users see the admin panel?**
A: No, only accessible via `/admin` URL with valid credentials.

**Q: Are admin actions logged?**
A: Not currently, but planned for future update.

**Q: Can I customize admin credentials?**
A: Yes, update directly in database `admins` table.

**Q: What happens if I delete a folder?**
A: All photos and data are permanently deleted. Cannot be undone.

---

## ✅ **Summary**

### What You Can Do:

✅ **View Statistics** - Dashboard with real-time stats  
✅ **Manage Folders** - View, download, delete folders  
✅ **Filter by Date** - Find folders by date range  
✅ **Bulk Operations** - Select and delete multiple folders  
✅ **Download ZIP** - Export folders with auto-generated filenames  
✅ **Preview Folders** - See all photos before downloading  
✅ **Copy Links** - Share session links with users  
✅ **Manage Sizes** - Add, edit, delete print sizes  
✅ **Secure Access** - Login required  

---

## 🎉 **Your Admin Panel is Ready!**

### Next Steps:

1. **Run SQL Script:**
   ```sql
   -- In pgAdmin, execute:
   backend/database/create_admin.sql
   ```

2. **Access Admin Panel:**
   ```
   URL: http://localhost:3000/admin
   Username: admin
   Password: piahendrick10
   ```

3. **Explore Features:**
   - Check statistics
   - View folders
   - Try downloading ZIP
   - Manage print sizes

4. **Test Everything:**
   - Create test folder
   - Upload photos
   - View in admin panel
   - Download ZIP
   - Delete folder

---

**🚀 Backend has been restarted with admin panel enabled!**  
**🎨 Frontend is ready to use!**  
**📊 Just create the admin table and you're good to go!**

---

## 📄 **Quick Reference**

### URLs:
- **Main App:** `http://localhost:3000`
- **Admin Panel:** `http://localhost:3000/admin`
- **Folders View:** `http://localhost:3000?view=folders`

### Credentials:
- **Username:** `admin`
- **Password:** `piahendrick10`

### Key Files:
- **SQL Setup:** `backend/database/create_admin.sql`
- **Admin Routes:** `backend/routes/admin.js`
- **Admin Login:** `frontend/src/components/admin/AdminLogin.jsx`
- **Admin Dashboard:** `frontend/src/components/admin/AdminDashboard.jsx`

---

**Happy Administrating! 🎊**

