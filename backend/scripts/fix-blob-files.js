const fs = require('fs');
const path = require('path');
const db = require('../database/db');

/**
 * This script renames blob files to have proper .jpg extensions
 * Run this once to fix existing files
 */

async function fixBlobFiles() {
  try {
    console.log('🔧 Starting blob file fix...');
    
    // Get all photos from database
    const result = await db.query('SELECT * FROM photos ORDER BY id');
    const photos = result.rows;
    
    console.log(`📊 Found ${photos.length} photos in database`);
    
    let fixedCount = 0;
    let skippedCount = 0;
    let errorCount = 0;
    
    for (const photo of photos) {
      const fileName = photo.file_name;
      const filePath = photo.file_path;
      
      // Check if file has no extension or has .blob extension
      const ext = path.extname(fileName);
      const needsFix = !ext || ext === '.blob' || fileName.endsWith('-blob');
      
      if (needsFix && fs.existsSync(filePath)) {
        try {
          // Create new filename with .jpg extension
          let newFileName = fileName;
          let newFilePath = filePath;
          
          if (fileName.endsWith('-blob')) {
            newFileName = fileName.replace(/-blob$/, '.jpg');
            newFilePath = filePath.replace(/-blob$/, '.jpg');
          } else if (ext === '.blob') {
            newFileName = fileName.replace(/\.blob$/, '.jpg');
            newFilePath = filePath.replace(/\.blob$/, '.jpg');
          } else if (!ext) {
            newFileName = fileName + '.jpg';
            newFilePath = filePath + '.jpg';
          }
          
          // Rename file on disk
          fs.renameSync(filePath, newFilePath);
          
          // Update database
          await db.query(
            'UPDATE photos SET file_name = $1, file_path = $2 WHERE id = $3',
            [newFileName, newFilePath, photo.id]
          );
          
          console.log(`✅ Fixed: ${fileName} → ${newFileName}`);
          fixedCount++;
        } catch (error) {
          console.error(`❌ Error fixing ${fileName}:`, error.message);
          errorCount++;
        }
      } else if (!fs.existsSync(filePath)) {
        console.log(`⚠️  File not found: ${filePath}`);
        errorCount++;
      } else {
        skippedCount++;
      }
    }
    
    console.log('\n📊 Summary:');
    console.log(`   ✅ Fixed: ${fixedCount} files`);
    console.log(`   ⏭️  Skipped: ${skippedCount} files (already have extensions)`);
    console.log(`   ❌ Errors: ${errorCount} files`);
    console.log('\n✨ Done!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  }
}

// Run the script
fixBlobFiles();

