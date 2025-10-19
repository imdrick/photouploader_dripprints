const express = require('express');
const router = express.Router();
const db = require('../database/db');
const archiver = require('archiver');
const fs = require('fs');
const path = require('path');

// Admin login
router.post('/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    // Check admin credentials
    const result = await db.query(
      'SELECT id, username FROM admins WHERE username = $1 AND password = $2',
      [username, password]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Update last login
    await db.query(
      'UPDATE admins SET last_login = CURRENT_TIMESTAMP WHERE id = $1',
      [result.rows[0].id]
    );

    res.json({
      success: true,
      message: 'Login successful',
      admin: {
        id: result.rows[0].id,
        username: result.rows[0].username
      }
    });
  } catch (error) {
    console.error('Error during admin login:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Get admin statistics
router.get('/admin/statistics', async (req, res) => {
  try {
    // Total folders
    const foldersResult = await db.query('SELECT COUNT(*) as count FROM users');
    const totalFolders = parseInt(foldersResult.rows[0].count);

    // Total photos
    const photosResult = await db.query('SELECT COUNT(*) as count FROM photos');
    const totalPhotos = parseInt(photosResult.rows[0].count);

    // Total size
    const sizeResult = await db.query('SELECT SUM(file_size) as total FROM photos');
    const totalSize = parseInt(sizeResult.rows[0].total) || 0;

    // Latest upload
    const latestResult = await db.query(
      'SELECT created_at FROM photos ORDER BY created_at DESC LIMIT 1'
    );
    const latestUpload = latestResult.rows.length > 0 ? latestResult.rows[0].created_at : null;

    res.json({
      success: true,
      statistics: {
        totalFolders,
        totalPhotos,
        totalSize,
        latestUpload
      }
    });
  } catch (error) {
    console.error('Error fetching admin statistics:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// Get all folders with filters
router.get('/admin/folders', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    let query = `
      SELECT 
        u.id,
        u.name,
        u.session_id,
        u.created_at,
        o.size_id,
        s.label as print_size,
        o.quantity,
        COUNT(p.id) as total_photos,
        SUM(p.file_size) as total_size
      FROM users u
      LEFT JOIN orders o ON u.session_id = o.session_id
      LEFT JOIN sizes s ON o.size_id = s.id
      LEFT JOIN photos p ON u.session_id = p.session_id
    `;

    const params = [];
    const conditions = [];

    if (startDate) {
      conditions.push(`u.created_at >= $${params.length + 1}`);
      params.push(startDate);
    }

    if (endDate) {
      conditions.push(`u.created_at <= $${params.length + 1}`);
      params.push(endDate);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += `
      GROUP BY u.id, u.name, u.session_id, u.created_at, o.size_id, s.label, o.quantity
      ORDER BY u.created_at DESC
    `;

    const result = await db.query(query, params);

    const folders = result.rows.map(row => ({
      id: row.id,
      name: row.name,
      sessionId: row.session_id,
      createdAt: row.created_at,
      printSize: row.print_size || 'Not specified',
      quantity: row.quantity || 0,
      totalPhotos: parseInt(row.total_photos) || 0,
      totalSize: parseInt(row.total_size) || 0
    }));

    res.json({
      success: true,
      folders
    });
  } catch (error) {
    console.error('Error fetching admin folders:', error);
    res.status(500).json({ error: 'Failed to fetch folders' });
  }
});

// Get folder details
router.get('/admin/folder/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;

    // Get folder info
    const folderResult = await db.query(
      'SELECT * FROM users WHERE session_id = $1',
      [sessionId]
    );

    if (folderResult.rows.length === 0) {
      return res.status(404).json({ error: 'Folder not found' });
    }

    // Get photos
    const photosResult = await db.query(
      'SELECT * FROM photos WHERE session_id = $1 ORDER BY created_at DESC',
      [sessionId]
    );

    // Get order info
    const orderResult = await db.query(
      `SELECT o.*, s.label as print_size 
       FROM orders o
       LEFT JOIN sizes s ON o.size_id = s.id
       WHERE o.session_id = $1`,
      [sessionId]
    );

    const photos = photosResult.rows.map(photo => ({
      id: photo.id,
      fileName: photo.file_name,
      url: `/uploads/${sessionId}/${photo.file_name}`,
      size: photo.file_size,
      createdAt: photo.created_at
    }));

    res.json({
      success: true,
      folder: {
        ...folderResult.rows[0],
        order: orderResult.rows[0] || null,
        photos
      }
    });
  } catch (error) {
    console.error('Error fetching folder details:', error);
    res.status(500).json({ error: 'Failed to fetch folder details' });
  }
});

// Download folder as ZIP
router.get('/admin/download/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;

    // Get folder info
    const folderResult = await db.query(
      `SELECT u.name, o.quantity, s.label as print_size, u.created_at, COUNT(p.id) as total_photos
       FROM users u
       LEFT JOIN orders o ON u.session_id = o.session_id
       LEFT JOIN sizes s ON o.size_id = s.id
       LEFT JOIN photos p ON u.session_id = p.session_id
       WHERE u.session_id = $1
       GROUP BY u.name, o.quantity, s.label, u.created_at`,
      [sessionId]
    );

    if (folderResult.rows.length === 0) {
      return res.status(404).json({ error: 'Folder not found' });
    }

    const folder = folderResult.rows[0];
    const uploadDate = new Date(folder.created_at).toISOString().split('T')[0];
    const printSize = (folder.print_size || 'NoSize').replace(/\s+/g, '');
    const folderName = folder.name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    
    // Filename: name_size_totalpictures_uploadeddate
    const zipFilename = `${folderName}_${printSize}_${folder.total_photos}photos_${uploadDate}.zip`;

    // Get photos
    const photosResult = await db.query(
      'SELECT file_name, file_path FROM photos WHERE session_id = $1',
      [sessionId]
    );

    if (photosResult.rows.length === 0) {
      return res.status(404).json({ error: 'No photos found in this folder' });
    }

    // Set headers
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${zipFilename}"`);

    // Create ZIP archive
    const archive = archiver('zip', {
      zlib: { level: 9 } // Maximum compression
    });

    // Pipe archive to response
    archive.pipe(res);

    // Add files to archive with clean names
    for (const photo of photosResult.rows) {
      const filePath = photo.file_path;
      if (fs.existsSync(filePath)) {
        // Remove UUID prefix from filename (format: uuid-filename.ext)
        let cleanName = photo.file_name;
        const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-/i;
        if (uuidPattern.test(cleanName)) {
          cleanName = cleanName.replace(uuidPattern, '');
        }
        
        // Ensure file has extension
        const ext = path.extname(cleanName);
        if (!ext || ext === '.blob') {
          // Try to detect from file content or default to .jpg
          cleanName = cleanName.replace(/\.blob$/, '') + '.jpg';
        }
        
        archive.file(filePath, { name: cleanName });
      }
    }

    // Finalize archive
    await archive.finalize();

  } catch (error) {
    console.error('Error downloading folder:', error);
    res.status(500).json({ error: 'Failed to download folder' });
  }
});

// Bulk delete folders
router.post('/admin/bulk-delete', async (req, res) => {
  try {
    const { sessionIds } = req.body;

    if (!sessionIds || !Array.isArray(sessionIds) || sessionIds.length === 0) {
      return res.status(400).json({ error: 'Session IDs array is required' });
    }

    // Delete photos from filesystem
    for (const sessionId of sessionIds) {
      const photosResult = await db.query(
        'SELECT file_path FROM photos WHERE session_id = $1',
        [sessionId]
      );

      for (const photo of photosResult.rows) {
        if (fs.existsSync(photo.file_path)) {
          fs.unlinkSync(photo.file_path);
        }
      }

      // Delete session folder
      const sessionFolder = path.join(__dirname, '..', 'uploads', sessionId);
      if (fs.existsSync(sessionFolder)) {
        fs.rmdirSync(sessionFolder, { recursive: true });
      }
    }

    // Delete from database (cascade will handle photos and orders)
    await db.query(
      'DELETE FROM users WHERE session_id = ANY($1)',
      [sessionIds]
    );

    res.json({
      success: true,
      message: `${sessionIds.length} folder(s) deleted successfully`
    });
  } catch (error) {
    console.error('Error bulk deleting folders:', error);
    res.status(500).json({ error: 'Failed to delete folders' });
  }
});

// Get all product types
router.get('/admin/product-types', async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM product_types ORDER BY id ASC'
    );

    res.json({
      success: true,
      productTypes: result.rows
    });
  } catch (error) {
    console.error('Error fetching product types:', error);
    res.status(500).json({ error: 'Failed to fetch product types' });
  }
});

// Add new product type
router.post('/admin/product-types', async (req, res) => {
  try {
    const { name, code, apiParam, description } = req.body;

    if (!name || !code) {
      return res.status(400).json({ error: 'Name and code are required' });
    }

    const result = await db.query(
      'INSERT INTO product_types (name, code, api_param, description, is_active) VALUES ($1, $2, $3, $4, true) RETURNING *',
      [name, code.toUpperCase(), apiParam || null, description || null]
    );

    res.json({
      success: true,
      message: 'Product type added successfully',
      productType: result.rows[0]
    });
  } catch (error) {
    console.error('Error adding product type:', error);
    if (error.code === '23505') { // Unique constraint violation
      return res.status(400).json({ error: 'Product type with this name or code already exists' });
    }
    res.status(500).json({ error: 'Failed to add product type' });
  }
});

// Update product type
router.put('/admin/product-types/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, code, apiParam, description, isActive } = req.body;

    const result = await db.query(
      'UPDATE product_types SET name = $1, code = $2, api_param = $3, description = $4, is_active = $5 WHERE id = $6 RETURNING *',
      [name, code.toUpperCase(), apiParam || null, description || null, isActive, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product type not found' });
    }

    res.json({
      success: true,
      message: 'Product type updated successfully',
      productType: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating product type:', error);
    res.status(500).json({ error: 'Failed to update product type' });
  }
});

// Delete product type
router.delete('/admin/product-types/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Check if product type is being used
    const sizesResult = await db.query(
      'SELECT COUNT(*) as count FROM sizes WHERE product_type_id = $1',
      [id]
    );

    if (parseInt(sizesResult.rows[0].count) > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete product type that has sizes associated with it' 
      });
    }

    const result = await db.query(
      'DELETE FROM product_types WHERE id = $1 RETURNING *',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product type not found' });
    }

    res.json({
      success: true,
      message: 'Product type deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting product type:', error);
    res.status(500).json({ error: 'Failed to delete product type' });
  }
});

// Get all print sizes with product type info
router.get('/admin/sizes', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT s.*, pt.name as product_type_name, pt.code as product_type_code
      FROM sizes s
      JOIN product_types pt ON s.product_type_id = pt.id
      ORDER BY pt.id, s.display_order ASC
    `);

    res.json({
      success: true,
      sizes: result.rows
    });
  } catch (error) {
    console.error('Error fetching sizes:', error);
    res.status(500).json({ error: 'Failed to fetch sizes' });
  }
});

// Add new print size
router.post('/admin/sizes', async (req, res) => {
  try {
    const { label, displayOrder, productTypeId } = req.body;

    if (!label) {
      return res.status(400).json({ error: 'Label is required' });
    }

    if (!productTypeId) {
      return res.status(400).json({ error: 'Product type is required' });
    }

    const result = await db.query(
      'INSERT INTO sizes (label, product_type_id, display_order, is_active) VALUES ($1, $2, $3, true) RETURNING *',
      [label, productTypeId, displayOrder || 0]
    );

    res.json({
      success: true,
      message: 'Print size added successfully',
      size: result.rows[0]
    });
  } catch (error) {
    console.error('Error adding print size:', error);
    if (error.code === '23505') { // Unique constraint violation
      return res.status(400).json({ error: 'Print size already exists for this product type' });
    }
    res.status(500).json({ error: 'Failed to add print size' });
  }
});

// Update print size
router.put('/admin/sizes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { label, displayOrder, isActive, productTypeId } = req.body;

    const result = await db.query(
      'UPDATE sizes SET label = $1, product_type_id = $2, display_order = $3, is_active = $4 WHERE id = $5 RETURNING *',
      [label, productTypeId, displayOrder, isActive, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Print size not found' });
    }

    res.json({
      success: true,
      message: 'Print size updated successfully',
      size: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating print size:', error);
    res.status(500).json({ error: 'Failed to update print size' });
  }
});

// Delete print size
router.delete('/admin/sizes/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Check if size is being used
    const ordersResult = await db.query(
      'SELECT COUNT(*) as count FROM orders WHERE size_id = $1',
      [id]
    );

    if (parseInt(ordersResult.rows[0].count) > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete print size that is being used in orders' 
      });
    }

    const result = await db.query(
      'DELETE FROM sizes WHERE id = $1 RETURNING *',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Print size not found' });
    }

    res.json({
      success: true,
      message: 'Print size deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting print size:', error);
    res.status(500).json({ error: 'Failed to delete print size' });
  }
});

module.exports = router;

