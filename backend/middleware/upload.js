const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

// Ensure uploads directory exists
const uploadDir = process.env.UPLOAD_DIR || './uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const sessionId = req.body.sessionId || req.headers['x-session-id'];
    if (!sessionId) {
      return cb(new Error('Session ID is required'));
    }

    const sessionPath = path.join(uploadDir, sessionId);
    
    // Create session folder if it doesn't exist
    if (!fs.existsSync(sessionPath)) {
      fs.mkdirSync(sessionPath, { recursive: true });
    }

    cb(null, sessionPath);
  },
  filename: (req, file, cb) => {
    // Get file extension from original name or mime type
    let ext = path.extname(file.originalname).toLowerCase();
    
    // If no extension or it's "blob", try to get from mimetype
    if (!ext || file.originalname === 'blob' || ext === '.blob') {
      const mimeToExt = {
        'image/jpeg': '.jpg',
        'image/jpg': '.jpg',
        'image/png': '.png',
        'image/gif': '.gif',
        'image/webp': '.webp',
        'image/heic': '.heic',
        'image/heif': '.heif'
      };
      ext = mimeToExt[file.mimetype] || '.jpg'; // Default to .jpg
    }
    
    // Sanitize base filename (without extension)
    const baseName = path.basename(file.originalname, path.extname(file.originalname))
      .replace(/[^a-zA-Z0-9]/g, '_')
      .toLowerCase()
      .substring(0, 50); // Limit length
    
    // Create unique filename: uuid-basename.ext
    const uniqueName = `${uuidv4()}-${baseName}${ext}`;
    cb(null, uniqueName);
  }
});

// File filter - only images
const fileFilter = (req, file, cb) => {
  const allowedExtensions = /\.(jpeg|jpg|png|gif|heic|webp)$/i;
  const allowedMimeTypes = /^image\/(jpeg|jpg|png|gif|heic|webp|x-png)$/i;
  
  const extname = allowedExtensions.test(file.originalname);
  const mimetype = allowedMimeTypes.test(file.mimetype) || file.mimetype.startsWith('image/');

  if (extname || mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed (JPEG, PNG, GIF, HEIC, WebP)'));
  }
};

// Configure multer
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB default
  }
});

module.exports = upload;

