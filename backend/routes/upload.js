const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const db = require('../database/db');
const fs = require('fs');
const path = require('path');

// Upload photos
router.post('/upload', upload.array('photos', 1000), async (req, res) => {
  try {
    const sessionId = req.body.sessionId || req.headers['x-session-id'];

    if (!sessionId) {
      return res.status(400).json({ error: 'Session ID is required' });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    // Verify session exists
    const sessionCheck = await db.query(
      'SELECT id FROM users WHERE session_id = $1',
      [sessionId]
    );

    if (sessionCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Save photo records to database
    const uploadedFiles = [];
    for (const file of req.files) {
      const result = await db.query(
        'INSERT INTO photos (session_id, file_name, file_path, file_size) VALUES ($1, $2, $3, $4) RETURNING *',
        [sessionId, file.filename, file.path, file.size]
      );
      uploadedFiles.push({
        id: result.rows[0].id,
        fileName: file.filename,
        originalName: file.originalname,
        size: file.size,
        path: `/uploads/${sessionId}/${file.filename}`
      });
    }

    res.json({
      success: true,
      message: `${uploadedFiles.length} file(s) uploaded successfully`,
      files: uploadedFiles
    });
  } catch (error) {
    console.error('Error uploading files:', error);
    res.status(500).json({ error: 'Failed to upload files' });
  }
});

// List photos for a session
router.get('/list/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;

    const result = await db.query(
      'SELECT * FROM photos WHERE session_id = $1 ORDER BY created_at DESC',
      [sessionId]
    );

    const photos = result.rows.map(photo => ({
      id: photo.id,
      fileName: photo.file_name,
      url: `/uploads/${sessionId}/${photo.file_name}`,
      size: photo.file_size,
      edited: photo.edited,
      createdAt: photo.created_at
    }));

    res.json({
      success: true,
      photos: photos,
      count: photos.length
    });
  } catch (error) {
    console.error('Error listing photos:', error);
    res.status(500).json({ error: 'Failed to list photos' });
  }
});

// Delete a photo
router.delete('/delete/:photoId', async (req, res) => {
  try {
    const { photoId } = req.params;

    // Get photo info
    const photoResult = await db.query(
      'SELECT * FROM photos WHERE id = $1',
      [photoId]
    );

    if (photoResult.rows.length === 0) {
      return res.status(404).json({ error: 'Photo not found' });
    }

    const photo = photoResult.rows[0];

    // Delete file from filesystem
    if (fs.existsSync(photo.file_path)) {
      fs.unlinkSync(photo.file_path);
    }

    // Delete from database
    await db.query('DELETE FROM photos WHERE id = $1', [photoId]);

    res.json({
      success: true,
      message: 'Photo deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting photo:', error);
    res.status(500).json({ error: 'Failed to delete photo' });
  }
});

module.exports = router;

