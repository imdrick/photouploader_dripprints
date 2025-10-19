# 📸 DripPrints Frontend

React + Tailwind CSS mobile-first photo upload UI.

## 📦 Installation

```bash
npm install
```

## ⚙️ Configuration

Create `.env` file:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

For production:
```env
REACT_APP_API_URL=https://yourdomain.com/api
```

## 🚀 Run

```bash
# Development
npm start
# Opens http://localhost:3000

# Build for production
npm run build
# Creates optimized build in /build
```

## 🎨 Features

### User Interface
- Mobile-first responsive design
- Touch-optimized interactions
- Smooth animations
- Dark/light theme support

### Photo Upload
- Drag-and-drop area
- Multiple file selection
- Client-side compression
- Upload progress tracking

### Photo Management
- Virtualized gallery (handles 1000+ photos)
- Lazy loading thumbnails
- Delete photos
- Edit photos (brightness, contrast, saturation)

### Photo Editing
- Swipe navigation
- Real-time preview
- Canvas-based filters
- Save adjustments

### Session Management
- Persistent sessions (localStorage)
- Resume uploads after refresh
- Session info display

## 📁 Component Structure

```
src/
├── components/
│   ├── UserForm.jsx           # Registration form
│   ├── UploadZone.jsx         # Drag-and-drop area
│   ├── ThumbnailGallery.jsx   # Photo grid
│   ├── PhotoEditor.jsx        # Edit modal
│   ├── TermsModal.jsx         # Terms agreement
│   ├── UploadProgress.jsx     # Progress overlay
│   └── SuccessModal.jsx       # Success message
├── api/
│   └── api.js                 # API client
├── utils/
│   └── imageUtils.js          # Image processing
├── App.jsx                    # Main component
└── config.js                  # Configuration
```

## 🎨 Styling

Using Tailwind CSS 3 with custom configuration:

- Primary color: Blue (customizable in `tailwind.config.js`)
- Responsive breakpoints: sm (640px), md (768px), lg (1024px)
- Custom animations: fade-in, slide-up
- Custom scrollbar styling

## 📱 Mobile Optimization

- Touch targets ≥ 44px
- Swipe gestures
- Fixed bottom action buttons
- Lazy loading images
- Virtualized lists
- Client-side compression

## 🔧 Configuration

Edit `src/config.js`:

```javascript
const config = {
  apiUrl: process.env.REACT_APP_API_URL,
  maxFileSize: 10 * 1024 * 1024, // 10MB
  maxFiles: 1000,
  compressionOptions: {
    maxSizeMB: 5,
    maxWidthOrHeight: 2048,
    useWebWorker: true,
  },
};
```

## 🧪 Testing

```bash
npm test
```

## 🏗️ Build

```bash
npm run build
```

Optimized build created in `build/` directory.

## 🚢 Deploy

### Static Hosting (Netlify/Vercel)
```bash
npm run build
# Upload /build folder
```

### Nginx
```bash
npm run build
sudo cp -r build/* /var/www/html/
```

### With Backend
See main [DEPLOYMENT.md](../DEPLOYMENT.md)

## 🐛 Troubleshooting

### API connection error
- Check `REACT_APP_API_URL` in `.env`
- Verify backend is running
- Check CORS settings

### Build fails
```bash
# Clear cache
rm -rf node_modules package-lock.json
npm install
```

### Photos not loading
- Check browser console
- Verify API URL is correct
- Check network tab in DevTools

## 📚 Libraries Used

| Library | Purpose |
|---------|---------|
| React 18 | UI framework |
| Tailwind CSS 3 | Styling |
| Axios | HTTP client |
| react-dropzone | File upload |
| react-window | Virtualization |
| react-swipeable | Gestures |
| browser-image-compression | Image compression |

## 🎯 Browser Support

- Chrome/Edge 90+
- Firefox 90+
- Safari 14+
- Mobile browsers (iOS 14+, Android 8+)

