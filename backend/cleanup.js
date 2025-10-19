#!/usr/bin/env node

/**
 * Cleanup Script - Removes old sessions and their associated files
 * Run via cron: 0 2 * * * node /path/to/cleanup.js
 */

const db = require('./database/db');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const DAYS_OLD = parseInt(process.env.SESSION_EXPIRY_DAYS) || 7;
const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';

async function cleanup() {
  console.log(`[${new Date().toISOString()}] Starting cleanup...`);
  console.log(`Removing sessions older than ${DAYS_OLD} days`);

  try {
    // Find old sessions
    const result = await db.query(
      `DELETE FROM users 
       WHERE last_activity < NOW() - INTERVAL '${DAYS_OLD} days' 
       RETURNING session_id`,
    );

    let deletedFolders = 0;
    let deletedFiles = 0;

    // Delete associated files
    for (const row of result.rows) {
      const sessionDir = path.join(__dirname, UPLOAD_DIR, row.session_id);
      
      if (fs.existsSync(sessionDir)) {
        // Count files before deletion
        const files = fs.readdirSync(sessionDir);
        deletedFiles += files.length;

        // Remove directory
        fs.rmSync(sessionDir, { recursive: true, force: true });
        deletedFolders++;
        
        console.log(`  ✓ Deleted session folder: ${row.session_id} (${files.length} files)`);
      }
    }

    console.log('');
    console.log('Cleanup Summary:');
    console.log(`  Sessions removed: ${result.rows.length}`);
    console.log(`  Folders deleted: ${deletedFolders}`);
    console.log(`  Files deleted: ${deletedFiles}`);
    console.log('');
    console.log('✅ Cleanup completed successfully');

    // Close database connection
    await db.pool.end();
    process.exit(0);

  } catch (error) {
    console.error('❌ Cleanup failed:', error);
    process.exit(1);
  }
}

// Run cleanup
cleanup();

