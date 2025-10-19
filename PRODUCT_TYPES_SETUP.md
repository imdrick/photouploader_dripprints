# 🎯 Product Types Feature - Setup Guide

## ✅ **What Was Implemented**

Added product type support to separate Photo Prints from Metal Prints with different API parameters.

---

## 📋 **Database Changes**

### **New Structure:**

#### **Product Types Table:**
```sql
product_types
  ├─ id (SERIAL PRIMARY KEY)
  ├─ name (VARCHAR 100) - Display name (e.g., "Photo Print", "Metal Print")
  ├─ code (VARCHAR 50) - Unique code (e.g., "PHOTO", "METAL")
  ├─ api_param (VARCHAR 100) - API parameter (e.g., NULL, "product=METAL")
  ├─ description (TEXT)
  ├─ is_active (BOOLEAN)
  └─ created_at (TIMESTAMP)
```

#### **Updated Sizes Table:**
```sql
sizes
  ├─ id (SERIAL PRIMARY KEY)
  ├─ label (VARCHAR 100)
  ├─ product_type_id (INTEGER) ← NEW! Links to product_types
  ├─ display_order (INTEGER)
  ├─ is_active (BOOLEAN)
  └─ created_at (TIMESTAMP)
```

---

## 🚀 **Step 1: Run Database Migration**

### **Option A: Using pgAdmin (Recommended)**

1. Open **pgAdmin**
2. Connect to your PostgreSQL server
3. Right-click on **`dripprints`** database → **Query Tool**
4. Open file: `backend/database/migrate_product_types.sql`
5. Click **Execute** (or press F5)
6. Check output for success messages

### **Option B: Using SQL Script**

Copy and paste this into pgAdmin Query Tool:

```sql
-- Step 1: Create product_types table
CREATE TABLE IF NOT EXISTS product_types (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(50) NOT NULL UNIQUE,
    api_param VARCHAR(100),
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Step 2: Insert default product types
INSERT INTO product_types (name, code, api_param, description) VALUES
    ('Photo Print', 'PHOTO', NULL, 'Standard photo prints'),
    ('Metal Print', 'METAL', 'product=METAL', 'Metal prints')
ON CONFLICT (code) DO NOTHING;

-- Step 3: Add product_type_id column to sizes table (if not exists)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='sizes' AND column_name='product_type_id') THEN
        ALTER TABLE sizes ADD COLUMN product_type_id INTEGER;
    END IF;
END $$;

-- Step 4: Set default product_type_id for existing sizes (Photo Print)
UPDATE sizes 
SET product_type_id = (SELECT id FROM product_types WHERE code = 'PHOTO')
WHERE product_type_id IS NULL;

-- Step 5: Make product_type_id NOT NULL
ALTER TABLE sizes ALTER COLUMN product_type_id SET NOT NULL;

-- Step 6: Add foreign key constraint
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name='sizes_product_type_id_fkey') THEN
        ALTER TABLE sizes ADD CONSTRAINT sizes_product_type_id_fkey 
        FOREIGN KEY (product_type_id) REFERENCES product_types(id);
    END IF;
END $$;

-- Step 7: Drop old unique constraint on label only
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.table_constraints 
               WHERE constraint_name='sizes_label_key') THEN
        ALTER TABLE sizes DROP CONSTRAINT sizes_label_key;
    END IF;
END $$;

-- Step 8: Add new unique constraint on (label, product_type_id)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name='sizes_label_product_type_id_key') THEN
        ALTER TABLE sizes ADD CONSTRAINT sizes_label_product_type_id_key 
        UNIQUE (label, product_type_id);
    END IF;
END $$;

-- Step 9: Insert default Metal Print sizes
INSERT INTO sizes (label, product_type_id, display_order) 
SELECT 'A4 Metal', id, 1 FROM product_types WHERE code = 'METAL'
ON CONFLICT (label, product_type_id) DO NOTHING;

INSERT INTO sizes (label, product_type_id, display_order) 
SELECT 'A3 Metal', id, 2 FROM product_types WHERE code = 'METAL'
ON CONFLICT (label, product_type_id) DO NOTHING;

-- Verify migration
SELECT 'Product Types Created:' as info;
SELECT * FROM product_types;

SELECT 'Sizes with Product Types:' as info;
SELECT s.id, s.label, pt.name as product_type, pt.api_param, s.display_order 
FROM sizes s
JOIN product_types pt ON s.product_type_id = pt.id
ORDER BY pt.id, s.display_order;
```

---

## 🎨 **Step 2: Start Backend Server**

```bash
cd backend
npm run dev
```

**Expected Output:**
```
🚀 DripPrints Backend running on port 5000
📁 Environment: development
📸 Upload directory: ./uploads
✅ Connected to PostgreSQL database
```

---

## 🌐 **Step 3: Refresh Frontend**

```bash
# Frontend should already be running, just refresh browser
# Or restart if needed:
cd frontend
npm start
```

---

## ✨ **What Users Will See**

### **Homepage - Customer Form:**

**🔗 Product Type is URL-Based (No visible tabs)**

```
┌─────────────────────────────────────┐
│  Your Name: [John Doe_______]      │
│                                     │
│  Print Size:                        │
│  [▼ 4R Size____________]           │  ← Filtered by URL parameter
│                                     │
│  Quantity: [100_____]               │
│                                     │
│  [Continue to Upload]               │
└─────────────────────────────────────┘
```

**URL Examples:**

1. **Default / Photo Print:**
   - URL: `http://localhost:3000`
   - Shows: Instax Mini, 2R Size, 3R Size, 4R Size, 5R Size
   - API: Default (PHOTO)

2. **Metal Print:**
   - URL: `http://localhost:3000?product=METAL`
   - Shows: A4 Metal, A3 Metal
   - API: ?product=METAL filtered

3. **Future Product Types:**
   - URL: `http://localhost:3000?product=CANVAS`
   - Shows: Only Canvas sizes
   - API: ?product=CANVAS filtered

---

## 📊 **Admin Panel - Size Manager:**

```
┌─────────────────────────────────────────────────┐
│  📏 Manage Print Sizes                          │
│  Organized by product type                      │
├─────────────────────────────────────────────────┤
│                                                 │
│  ➕ Add New Print Size                          │
│  [Product Type ▼] [Label_____] [Order] [Add]   │
│                                                 │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   │
│                                                 │
│  📸 Photo Print (Default API)                   │
│  ├─ Instax Mini     Order: 1  [Edit] [Delete]  │
│  ├─ 2R Size         Order: 2  [Edit] [Delete]  │
│  ├─ 3R Size         Order: 3  [Edit] [Delete]  │
│  ├─ 4R Size         Order: 4  [Edit] [Delete]  │
│  └─ 5R Size         Order: 5  [Edit] [Delete]  │
│                                                 │
│  🎨 Metal Print (API: ?product=METAL)           │
│  ├─ A4 Metal        Order: 1  [Edit] [Delete]  │
│  └─ A3 Metal        Order: 2  [Edit] [Delete]  │
│                                                 │
└─────────────────────────────────────────────────┘
```

---

## 🔧 **Files Modified**

### **Backend:**
1. ✅ `backend/database/schema.sql` - Added product_types table
2. ✅ `backend/database/migrate_product_types.sql` - Migration script
3. ✅ `backend/routes/sizes.js` - Added product type endpoints
4. ✅ `backend/routes/admin.js` - Updated admin endpoints

### **Frontend:**
1. ✅ `frontend/src/api/api.js` - Added product type API functions
2. ✅ `frontend/src/components/UserForm.jsx` - Added product type tabs
3. ✅ `frontend/src/components/admin/AdminSizeManager.jsx` - Grouped by product type

---

## 🧪 **Testing**

### **Test 1: Homepage Product Types**
1. Open homepage
2. See two tabs: "Photo Print" and "Metal Print"
3. Click "Photo Print" → See photo sizes
4. Click "Metal Print" → See metal sizes
5. ✅ Should switch smoothly

### **Test 2: Admin Size Manager**
1. Login to admin panel
2. Click "📏 Manage Sizes"
3. See sizes grouped by product type
4. Try adding a new size
5. Select product type from dropdown
6. ✅ Should save correctly

### **Test 3: API Parameters**
1. Create session with "Photo Print" size
2. Check order in database
3. Should have no special API parameter
4. Create session with "Metal Print" size
5. Check order in database
6. Should reference metal product type

---

## 📝 **Default Data After Migration**

### **Product Types:**
| ID | Name | Code | API Param | Description |
|----|------|------|-----------|-------------|
| 1 | Photo Print | PHOTO | NULL | Standard photo prints |
| 2 | Metal Print | METAL | product=METAL | Metal prints |

### **Photo Print Sizes:**
| ID | Label | Product Type | Order |
|----|-------|--------------|-------|
| 1 | Instax Mini | Photo Print | 1 |
| 2 | 2R Size | Photo Print | 2 |
| 3 | 3R Size | Photo Print | 3 |
| 4 | 4R Size | Photo Print | 4 |
| 5 | 5R Size | Photo Print | 5 |

### **Metal Print Sizes:**
| ID | Label | Product Type | Order |
|----|-------|--------------|-------|
| 6 | A4 Metal | Metal Print | 1 |
| 7 | A3 Metal | Metal Print | 2 |

---

## 🎯 **API Endpoints**

### **Public Endpoints:**

#### **GET `/api/product-types`**
Get all active product types
```json
{
  "success": true,
  "productTypes": [
    {
      "id": 1,
      "name": "Photo Print",
      "code": "PHOTO",
      "api_param": null
    },
    {
      "id": 2,
      "name": "Metal Print",
      "code": "METAL",
      "api_param": "product=METAL"
    }
  ]
}
```

#### **GET `/api/sizes?productType=PHOTO`**
Get sizes for specific product type
```json
{
  "success": true,
  "sizes": [
    {
      "id": 1,
      "label": "4R Size",
      "product_type_name": "Photo Print",
      "product_type_code": "PHOTO",
      "api_param": null
    }
  ]
}
```

#### **GET `/api/sizes-grouped`**
Get sizes grouped by product type
```json
{
  "success": true,
  "groups": [
    {
      "product_type_id": 1,
      "product_type_name": "Photo Print",
      "product_type_code": "PHOTO",
      "api_param": null,
      "sizes": [
        {"id": 1, "label": "Instax Mini", "display_order": 1},
        {"id": 2, "label": "2R Size", "display_order": 2}
      ]
    }
  ]
}
```

### **Admin Endpoints:**

#### **GET `/api/admin/product-types`**
Get all product types (including inactive)

#### **GET `/api/admin/sizes`**
Get all sizes with product type info

#### **POST `/api/admin/sizes`**
Add new size
```json
{
  "label": "6R Size",
  "productTypeId": 1,
  "displayOrder": 6
}
```

#### **PUT `/api/admin/sizes/:id`**
Update size
```json
{
  "label": "6R Size Updated",
  "productTypeId": 1,
  "displayOrder": 6,
  "isActive": true
}
```

#### **DELETE `/api/admin/sizes/:id`**
Delete size

---

## 💡 **Adding More Product Types**

### **Example: Add "Canvas Print"**

```sql
-- 1. Add product type
INSERT INTO product_types (name, code, api_param, description) VALUES
    ('Canvas Print', 'CANVAS', 'product=CANVAS', 'Canvas prints');

-- 2. Add sizes for Canvas Print
INSERT INTO sizes (label, product_type_id, display_order) 
SELECT '12x12 Canvas', id, 1 FROM product_types WHERE code = 'CANVAS';

INSERT INTO sizes (label, product_type_id, display_order) 
SELECT '16x20 Canvas', id, 2 FROM product_types WHERE code = 'CANVAS';

INSERT INTO sizes (label, product_type_id, display_order) 
SELECT '24x36 Canvas', id, 3 FROM product_types WHERE code = 'CANVAS';
```

**Result:** Users will see 3 tabs:
- Photo Print (default)
- Metal Print (?product=METAL)
- Canvas Print (?product=CANVAS)

---

## 🐛 **Troubleshooting**

### **Issue: "Column product_type_id does not exist"**
**Solution:** Run the migration script in pgAdmin

### **Issue: "No sizes showing on homepage"**
**Solution:** 
1. Check database has product_types
2. Check sizes have product_type_id
3. Restart backend server

### **Issue: "Admin size manager not loading"**
**Solution:**
1. Check browser console for errors
2. Verify API endpoints return data
3. Check backend is running

### **Issue: "Cannot add size - product type required"**
**Solution:**
1. Make sure migration ran successfully
2. Check product_types table has data
3. Select a product type from dropdown

---

## ✅ **Quick Checklist**

Before testing, verify:

- [ ] Database migration completed
- [ ] Backend server restarted
- [ ] Frontend refreshed in browser
- [ ] Can see product type tabs on homepage
- [ ] Can switch between product types
- [ ] Sizes change when switching tabs
- [ ] Admin panel shows grouped sizes
- [ ] Can add/edit/delete sizes in admin

---

## 🎉 **Summary**

### **What Changed:**

**Before:**
```
Homepage:
  URL: http://localhost:3000
  Print Size: [All sizes mixed together]

Admin:
  All sizes in flat list
```

**After:**
```
Homepage (URL-based filtering):
  URL: http://localhost:3000
  Print Size: [Only Photo Print sizes]
  
  URL: http://localhost:3000?product=METAL
  Print Size: [Only Metal Print sizes]

Admin:
  📸 Photo Print
    ├─ Instax Mini, 2R, 3R, 4R, 5R
  🎨 Metal Print
    ├─ A4 Metal, A3 Metal
```

### **Benefits:**

✅ **URL-Based Filtering** - Different URLs show different product types automatically  
✅ **No Customer Confusion** - Each URL shows only relevant sizes  
✅ **Different API Parameters** - Each product type can have unique API settings  
✅ **Organized Admin** - Sizes grouped logically in admin panel  
✅ **Scalable** - Easy to add more product types (Canvas, Acrylic, etc.)  
✅ **Shareable Links** - Share specific URLs for Photo vs Metal prints  
✅ **Clean UI** - Simple dropdown, no visible product type selector  

---

## 📞 **Need Help?**

Check these files:
- `backend/database/migrate_product_types.sql` - Full migration script
- `ADMIN_QUICK_START.md` - Admin panel setup
- `backend/routes/sizes.js` - API implementation

---

**Ready to test! Run the migration and restart the backend to get started!** 🚀

