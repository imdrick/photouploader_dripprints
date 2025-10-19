# 🔙 DripPrints Backend

Node.js + Express API for photo upload and management.

## 📦 Installation

```bash
npm install
```

## ⚙️ Configuration

Create `.env` file:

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
SESSION_EXPIRY_DAYS=7
```

## 🗄️ Database Setup

```bash
# Create database
createdb dripprints

# Run schema
psql -U postgres -d dripprints -f database/schema.sql
```

## 🚀 Run

```bash
# Development
npm run dev

# Production
npm start
```

## 📡 API Endpoints

### Session
- `POST /api/create-session` - Create new session
- `GET /api/session/:sessionId` - Get session info

### Upload
- `POST /api/upload` - Upload photos
- `GET /api/list/:sessionId` - List photos
- `DELETE /api/delete/:photoId` - Delete photo

### Sizes
- `GET /api/sizes` - Get all sizes
- `POST /api/sizes` - Add size (admin)
- `PUT /api/sizes/:id` - Update size (admin)
- `DELETE /api/sizes/:id` - Delete size (admin)

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders/:sessionId` - Get orders

## 🧹 Cleanup

Run cleanup script to remove old sessions:

```bash
node cleanup.js
```

Add to crontab for automatic cleanup:
```bash
0 2 * * * cd /path/to/backend && node cleanup.js >> cleanup.log 2>&1
```

## 📁 File Structure

```
backend/
├── database/
│   ├── db.js              # Database connection
│   └── schema.sql         # Database schema
├── middleware/
│   └── upload.js          # File upload config
├── routes/
│   ├── session.js         # Session routes
│   ├── upload.js          # Upload routes
│   ├── sizes.js           # Size routes
│   └── orders.js          # Order routes
├── uploads/               # File storage
├── cleanup.js             # Cleanup script
└── server.js              # Main server file
```

## 🔒 Security

- Rate limiting: 100 req/15min
- File size limit: 10MB
- Allowed types: JPEG, PNG, GIF, WebP, HEIC
- Helmet.js security headers
- CORS protection
- SQL injection protection

## 🐛 Troubleshooting

### Database connection error
```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Test connection
psql -U postgres -d dripprints -c "SELECT 1"
```

### Port already in use
```bash
# Find process using port 5000
lsof -i :5000

# Kill process
kill -9 <PID>
```

## 📊 Monitoring

```bash
# Check logs
tail -f logs/*.log

# Monitor with PM2
pm2 monit
pm2 logs dripprints-backend
```

