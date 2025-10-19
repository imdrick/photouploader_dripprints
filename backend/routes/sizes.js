const express = require('express');
const router = express.Router();
const db = require('../database/db');

// Get all product types
router.get('/product-types', async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM product_types WHERE is_active = true ORDER BY id ASC'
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

// Get all active print sizes with product type info
router.get('/sizes', async (req, res) => {
  try {
    const { productType } = req.query;
    
    let query = `
      SELECT s.*, pt.name as product_type_name, pt.code as product_type_code, pt.api_param
      FROM sizes s
      JOIN product_types pt ON s.product_type_id = pt.id
      WHERE s.is_active = true AND pt.is_active = true
    `;
    
    const params = [];
    if (productType) {
      query += ' AND pt.code = $1';
      params.push(productType);
    }
    
    query += ' ORDER BY pt.id, s.display_order ASC';
    
    const result = await db.query(query, params);
    res.json({
      success: true,
      sizes: result.rows
    });
  } catch (error) {
    console.error('Error fetching sizes:', error);
    res.status(500).json({ error: 'Failed to fetch print sizes' });
  }
});

// Get sizes grouped by product type
router.get('/sizes-grouped', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT 
        pt.id as product_type_id,
        pt.name as product_type_name,
        pt.code as product_type_code,
        pt.api_param,
        json_agg(
          json_build_object(
            'id', s.id,
            'label', s.label,
            'display_order', s.display_order,
            'is_active', s.is_active
          ) ORDER BY s.display_order
        ) as sizes
      FROM product_types pt
      LEFT JOIN sizes s ON pt.id = s.product_type_id AND s.is_active = true
      WHERE pt.is_active = true
      GROUP BY pt.id, pt.name, pt.code, pt.api_param
      ORDER BY pt.id
    `);
    res.json({
      success: true,
      groups: result.rows
    });
  } catch (error) {
    console.error('Error fetching grouped sizes:', error);
    res.status(500).json({ error: 'Failed to fetch grouped sizes' });
  }
});

// Add new size (admin only - add auth middleware later)
router.post('/sizes', async (req, res) => {
  try {
    const { label, displayOrder, productTypeId } = req.body;

    if (!label || label.trim().length === 0) {
      return res.status(400).json({ error: 'Label is required' });
    }

    if (!productTypeId) {
      return res.status(400).json({ error: 'Product type is required' });
    }

    const result = await db.query(
      'INSERT INTO sizes (label, product_type_id, display_order) VALUES ($1, $2, $3) RETURNING *',
      [label.trim(), productTypeId, displayOrder || 0]
    );

    res.json({
      success: true,
      size: result.rows[0]
    });
  } catch (error) {
    console.error('Error adding size:', error);
    if (error.code === '23505') { // Unique constraint violation
      return res.status(409).json({ error: 'Size already exists for this product type' });
    }
    res.status(500).json({ error: 'Failed to add size' });
  }
});

// Update size
router.put('/sizes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { label, displayOrder, isActive, productTypeId } = req.body;

    const result = await db.query(
      `UPDATE sizes SET 
        label = COALESCE($1, label), 
        product_type_id = COALESCE($2, product_type_id),
        display_order = COALESCE($3, display_order), 
        is_active = COALESCE($4, is_active) 
      WHERE id = $5 RETURNING *`,
      [label, productTypeId, displayOrder, isActive, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Size not found' });
    }

    res.json({
      success: true,
      size: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating size:', error);
    res.status(500).json({ error: 'Failed to update size' });
  }
});

// Delete size
router.delete('/sizes/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      'DELETE FROM sizes WHERE id = $1 RETURNING *',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Size not found' });
    }

    res.json({
      success: true,
      message: 'Size deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting size:', error);
    res.status(500).json({ error: 'Failed to delete size' });
  }
});

module.exports = router;

