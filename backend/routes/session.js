const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../database/db');

// Create new session
router.post('/create-session', async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || name.trim().length === 0) {
      return res.status(400).json({ error: 'Name is required' });
    }

    const sessionId = uuidv4();

    const result = await db.query(
      'INSERT INTO users (name, session_id) VALUES ($1, $2) RETURNING *',
      [name.trim(), sessionId]
    );

    res.json({
      success: true,
      session: {
        id: result.rows[0].id,
        sessionId: sessionId,
        name: result.rows[0].name,
        createdAt: result.rows[0].created_at
      }
    });
  } catch (error) {
    console.error('Error creating session:', error);
    res.status(500).json({ error: 'Failed to create session' });
  }
});

// Get session info
router.get('/session/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;

    const result = await db.query(
      'SELECT * FROM users WHERE session_id = $1',
      [sessionId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Update last activity
    await db.query(
      'UPDATE users SET last_activity = CURRENT_TIMESTAMP WHERE session_id = $1',
      [sessionId]
    );

    res.json({
      success: true,
      session: result.rows[0]
    });
  } catch (error) {
    console.error('Error fetching session:', error);
    res.status(500).json({ error: 'Failed to fetch session' });
  }
});

module.exports = router;

