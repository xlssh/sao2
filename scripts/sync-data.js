import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.resolve(__dirname, '..');
const targetDir = path.join(rootDir, 'public', 'data');

async function syncData() {
  console.log('🔄 Syncing game configuration files...');
  
  // Ensure the target directory exists
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
    console.log(`📁 Created directory: ${targetDir}`);
  }

  // Read the root directory to find all cfg_*.json files
  try {
    const files = fs.readdirSync(rootDir);
    const jsonFiles = files.filter(file => file.startsWith('cfg_') && file.endsWith('.json'));
    
    let count = 0;
    for (const file of jsonFiles) {
      const srcPath = path.join(rootDir, file);
      const destPath = path.join(targetDir, file);
      
      fs.copyFileSync(srcPath, destPath);
      count++;
    }
    
    console.log(`✅ Successfully copied ${count} configuration files to /public/data/`);
  } catch (error) {
    console.error('❌ Error syncing data:', error);
    process.exit(1);
  }
}

syncData();
