const express = require('express');
const router = express.Router();
const db = require('../database/db');

// Create order
router.post('/orders', async (req, res) => {
  try {
    const { sessionId, sizeId, quantity } = req.body;

    if (!sessionId || !sizeId || !quantity) {
      return res.status(400).json({ error: 'Session ID, size, and quantity are required' });
    }

    // Get photo count for this session
    const photoCount = await db.query(
      'SELECT COUNT(*) as count FROM photos WHERE session_id = $1',
      [sessionId]
    );

    const result = await db.query(
      'INSERT INTO orders (session_id, size_id, quantity, total_photos) VALUES ($1, $2, $3, $4) RETURNING *',
      [sessionId, sizeId, quantity, photoCount.rows[0].count]
    );

    res.json({
      success: true,
      order: result.rows[0]
    });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

// Get orders for session
router.get('/orders/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;

    const result = await db.query(
      `SELECT o.*, s.label as size_label, u.name as customer_name 
       FROM orders o 
       JOIN sizes s ON o.size_id = s.id 
       JOIN users u ON o.session_id = u.session_id 
       WHERE o.session_id = $1 
       ORDER BY o.created_at DESC`,
      [sessionId]
    );

    res.json({
      success: true,
      orders: result.rows
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// Update order status
router.put('/orders/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const result = await db.query(
      'UPDATE orders SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json({
      success: true,
      order: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating order:', error);
    res.status(500).json({ error: 'Failed to update order' });
  }
});

module.exports = router;

