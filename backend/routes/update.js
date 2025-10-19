const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const db = require('../database/db');
const fs = require('fs');

// Update/replace a photo with edited version
router.put('/update/:photoId', upload.single('photo'), async (req, res) => {
  try {
    const { photoId } = req.params;

    // Get existing photo info
    const photoResult = await db.query(
      'SELECT * FROM photos WHERE id = $1',
      [photoId]
    );

    if (photoResult.rows.length === 0) {
      return res.status(404).json({ error: 'Photo not found' });
    }

    const existingPhoto = photoResult.rows[0];

    // Delete old file
    if (fs.existsSync(existingPhoto.file_path)) {
      fs.unlinkSync(existingPhoto.file_path);
    }

    // Update database with new file info
    const result = await db.query(
      'UPDATE photos SET file_name = $1, file_path = $2, file_size = $3, edited = true WHERE id = $4 RETURNING *',
      [req.file.filename, req.file.path, req.file.size, photoId]
    );

    res.json({
      success: true,
      message: 'Photo updated successfully',
      photo: {
        id: result.rows[0].id,
        fileName: req.file.filename,
        url: `/uploads/${existingPhoto.session_id}/${req.file.filename}`,
        size: req.file.size,
        edited: true
      }
    });
  } catch (error) {
    console.error('Error updating photo:', error);
    res.status(500).json({ error: 'Failed to update photo' });
  }
});

module.exports = router;

