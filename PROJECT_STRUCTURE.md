# 📐 Project Structure & Architecture

## 📂 Directory Overview

```
photouploadv3/
│
├── 📁 backend/                     # Node.js + Express API
│   ├── 📁 database/
│   │   ├── db.js                   # PostgreSQL connection pool
│   │   └── schema.sql              # Database tables & indexes
│   │
│   ├── 📁 middleware/
│   │   └── upload.js               # Multer config for file uploads
│   │
│   ├── 📁 routes/
│   │   ├── session.js              # POST /create-session, GET /session/:id
│   │   ├── upload.js               # POST /upload, GET /list, DELETE /delete
│   │   ├── sizes.js                # GET/POST/PUT/DELETE /sizes
│   │   └── orders.js               # POST /orders, GET /orders/:sessionId
│   │
│   ├── 📁 uploads/                 # File storage (created at runtime)
│   │   └── [session-id]/           # Each session has its own folder
│   │       └── [uuid]-photo.jpg
│   │
│   ├── cleanup.js                  # Cron script to delete old sessions
│   ├── server.js                   # Express app entry point
│   ├── package.json
│   └── .env                        # Environment variables
│
├── 📁 frontend/                    # React + Tailwind UI
│   ├── 📁 public/
│   │   └── index.html              # HTML template
│   │
│   ├── 📁 src/
│   │   ├── 📁 api/
│   │   │   └── api.js              # Axios API client with interceptors
│   │   │
│   │   ├── 📁 components/
│   │   │   ├── UserForm.jsx        # Step 1: Name, size, quantity
│   │   │   ├── UploadZone.jsx      # Drag-and-drop area
│   │   │   ├── ThumbnailGallery.jsx # Virtualized photo grid
│   │   │   ├── PhotoEditor.jsx     # Edit modal with sliders
│   │   │   ├── TermsModal.jsx      # Terms & conditions
│   │   │   ├── UploadProgress.jsx  # Progress bar overlay
│   │   │   └── SuccessModal.jsx    # Upload complete message
│   │   │
│   │   ├── 📁 utils/
│   │   │   └── imageUtils.js       # Compression, filters, validation
│   │   │
│   │   ├── App.jsx                 # Main app component
│   │   ├── index.js                # React entry point
│   │   ├── index.css               # Tailwind imports + custom CSS
│   │   └── config.js               # App configuration
│   │
│   ├── package.json
│   ├── tailwind.config.js          # Tailwind customization
│   └── .env                        # API URL
│
├── 📁 deploy/                      # Production deployment configs
│   ├── ecosystem.config.js         # PM2 process manager config
│   ├── nginx.conf                  # Nginx reverse proxy + SSL
│   └── setup-vps.sh                # Automated VPS setup script
│
├── README.md                       # Full documentation
├── DEPLOYMENT.md                   # Production deployment guide
├── QUICKSTART.md                   # 5-minute local setup
├── PROJECT_STRUCTURE.md            # This file
└── .gitignore                      # Git ignore rules
```

## 🔄 Data Flow

### 1. User Registration Flow
```
User Form (Frontend)
    ↓ POST {name}
Session API (Backend)
    ↓ INSERT INTO users
PostgreSQL
    ↓ RETURN session_id
localStorage + State
```

### 2. Photo Upload Flow
```
File Selection (Frontend)
    ↓ Compress with browser-image-compression
Terms Modal
    ↓ User agrees
Upload API (Backend)
    ↓ Multer saves to /uploads/{session_id}/
    ↓ INSERT INTO photos
PostgreSQL
    ↓ RETURN file metadata
Refresh Gallery
```

### 3. Photo Editing Flow
```
Click Thumbnail
    ↓
PhotoEditor Modal
    ↓ Adjust sliders
Canvas API applies filters
    ↓ Convert to blob
(Future: Upload edited version)
```

### 4. Session Persistence
```
Create Session
    ↓
localStorage.setItem('sessionId')
    ↓
Page refresh
    ↓
useEffect checks localStorage
    ↓
Load existing photos
```

## 🗄️ Database Schema

### ER Diagram
```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│   users     │──────<│   photos    │       │   sizes     │
└─────────────┘   1:N └─────────────┘       └─────────────┘
      │                                              │
      │                                              │
      │              ┌─────────────┐                 │
      └─────────────>│   orders    │<────────────────┘
                  N:1└─────────────┘1:N
```

### Table Relationships

**users** (Sessions)
- Primary Key: `id`
- Unique: `session_id`
- Used for session tracking

**photos** (Uploaded files)
- Foreign Key: `session_id` → users
- Stores file metadata
- Cascade delete with user

**sizes** (Print options)
- Independent table
- Admin-editable
- Default sizes pre-populated

**orders** (Customer orders)
- Foreign Key: `session_id` → users
- Foreign Key: `size_id` → sizes
- Links user, photos, and print size

## 🔌 API Architecture

### REST Endpoints

| Endpoint | Method | Purpose | Request | Response |
|----------|--------|---------|---------|----------|
| `/api/create-session` | POST | New user | `{name}` | `{sessionId}` |
| `/api/session/:id` | GET | Get session | - | `{session}` |
| `/api/upload` | POST | Upload photos | FormData | `{files[]}` |
| `/api/list/:sessionId` | GET | List photos | - | `{photos[]}` |
| `/api/delete/:photoId` | DELETE | Delete photo | - | `{success}` |
| `/api/sizes` | GET | Get sizes | - | `{sizes[]}` |
| `/api/orders` | POST | Create order | `{sessionId, sizeId, quantity}` | `{order}` |

### API Response Format

**Success:**
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional message"
}
```

**Error:**
```json
{
  "error": "Error message",
  "details": "Optional details"
}
```

## 🎨 Frontend Architecture

### Component Hierarchy

```
App.jsx (Main state management)
├── UserForm.jsx
│   └── (loads sizes from API)
│
├── UploadZone.jsx
│   └── react-dropzone
│
├── ThumbnailGallery.jsx
│   ├── react-window (virtualization)
│   └── react-virtualized-auto-sizer
│
├── PhotoEditor.jsx
│   ├── react-swipeable (gestures)
│   └── Canvas API (filters)
│
├── TermsModal.jsx
├── UploadProgress.jsx
└── SuccessModal.jsx
```

### State Management

**Local State (useState)**
- Form inputs
- Modal visibility
- Upload progress
- Photo list

**Persistent State (localStorage)**
- `sessionId` - Current session
- `sessionData` - User info

**Server State (API)**
- Photos list
- Print sizes
- Orders

### Key Libraries

| Library | Purpose | Why? |
|---------|---------|------|
| `react-dropzone` | Drag & drop | Best UX for file uploads |
| `react-window` | Virtualization | Handle 1000+ photos smoothly |
| `react-swipeable` | Gestures | Mobile-friendly navigation |
| `browser-image-compression` | Compression | Reduce upload size/time |
| `axios` | HTTP client | Better than fetch (interceptors) |

## 🔒 Security Layers

### Backend Security

1. **Helmet.js** - Security headers
2. **Express Rate Limiter** - Prevent abuse
3. **Multer File Filter** - Validate file types
4. **File Size Limits** - Max 10MB per file
5. **Filename Sanitization** - Prevent directory traversal
6. **Parameterized Queries** - SQL injection prevention
7. **CORS** - Restrict origins (production)

### Frontend Security

1. **Input Validation** - Form validation
2. **File Type Check** - Client-side validation
3. **Content Security** - No inline scripts
4. **HTTPS Enforcement** - Production only
5. **No Sensitive Data** - In localStorage

## 📱 Mobile Optimization

### Performance
- **Lazy Loading** - Load images on scroll
- **Virtualization** - Only render visible items
- **Compression** - Reduce file sizes before upload
- **Progressive Enhancement** - Works without JS

### UX
- **Touch Targets** - 44x44px minimum
- **Swipe Gestures** - Natural navigation
- **Fixed Bottom Bar** - Easy thumb access
- **No Zoom Issues** - Proper viewport meta

### Responsive Design
```
Mobile:     < 640px  - 2 columns, large buttons
Tablet:  640-1024px  - 3 columns, medium UI
Desktop:   > 1024px  - 4+ columns, compact UI
```

## 🚀 Deployment Architecture

```
                    ┌──────────────┐
                    │   Internet   │
                    └──────┬───────┘
                           │
                    ┌──────▼───────┐
                    │  Cloudflare  │ (Optional)
                    │   DNS + SSL  │
                    └──────┬───────┘
                           │
                    ┌──────▼───────┐
                    │    Nginx     │
                    │  Port 80/443 │
                    └──────┬───────┘
                           │
              ┌────────────┴────────────┐
              │                         │
       ┌──────▼───────┐         ┌──────▼───────┐
       │   Frontend   │         │     API      │
       │  (React SPA) │         │   Express    │
       │     Static   │         │   Port 5000  │
       └──────────────┘         └──────┬───────┘
                                       │
                         ┌─────────────┴─────────────┐
                         │                           │
                  ┌──────▼───────┐          ┌────────▼────────┐
                  │  PostgreSQL  │          │  File Storage   │
                  │   Port 5432  │          │ /uploads/ or R2 │
                  └──────────────┘          └─────────────────┘
```

## 🔄 Future Enhancements

### Planned Features
- [ ] Cloudflare R2 integration
- [ ] Admin dashboard
- [ ] Email notifications
- [ ] SMS alerts
- [ ] Multi-language support
- [ ] Watermark preview
- [ ] Batch editing
- [ ] Order tracking
- [ ] Payment integration

### Scalability Path
1. **Horizontal Scaling** - Add more PM2 instances
2. **Database Replication** - PostgreSQL read replicas
3. **CDN for Static Files** - Cloudflare/CloudFront
4. **Object Storage** - Cloudflare R2 / S3
5. **Redis Caching** - Session + API caching
6. **Load Balancer** - Multiple VPS instances

---

**This architecture supports 100+ concurrent users on a basic VPS with room to scale! 🚀**

