import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.resolve(__dirname, '..');
const targetDir = path.join(rootDir, 'public', 'data');

// Files that are never shipped (engine internals, no player value).
const EXCLUDED = new Set([
  'cfg_battle_setting.json',
  'cfg_battle_shade.json',
  'cfg_filter.json',
  'cfg_system.json',
  'cfg_figure.json',
]);

function fileHash(buf) {
  return crypto.createHash('sha1').update(buf).digest('hex').slice(0, 10);
}

async function syncData() {
  console.log('🔄 Syncing game configuration files...');

  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
    console.log(`📁 Created directory: ${targetDir}`);
  }

  try {
    const files = fs.readdirSync(rootDir);
    const jsonFiles = files
      .filter((file) => file.startsWith('cfg_') && file.endsWith('.json'))
      .filter((file) => !EXCLUDED.has(file))
      .sort();

    const manifestFiles = {};
    let count = 0;
    for (const file of jsonFiles) {
      const srcPath = path.join(rootDir, file);
      const destPath = path.join(targetDir, file);
      const buf = fs.readFileSync(srcPath);
      fs.copyFileSync(srcPath, destPath);
      let rows = 0;
      try {
        const parsed = JSON.parse(buf.toString('utf8'));
        rows = Array.isArray(parsed) ? parsed.length : Object.keys(parsed).length;
      } catch {
        rows = 0;
      }
      manifestFiles[file.replace(/^cfg_/, '').replace(/\.json$/, '')] = {
        file,
        rows,
        bytes: buf.length,
        hash: fileHash(buf),
      };
      count++;
    }

    // Remove stale files in public/data that no longer exist in root
    // (keeps deploys clean when a cfg is deleted upstream).
    const destFiles = fs.readdirSync(targetDir).filter((f) => f.startsWith('cfg_') && f.endsWith('.json'));
    for (const stale of destFiles) {
      if (!jsonFiles.includes(stale) || EXCLUDED.has(stale)) {
        fs.unlinkSync(path.join(targetDir, stale));
        console.log(`🧹 Removed stale: ${stale}`);
      }
    }

    const manifest = {
      version: process.env.DATA_VERSION || new Date().toISOString().slice(0, 10),
      generatedAt: new Date().toISOString(),
      base: 'data',
      count,
      files: manifestFiles,
    };
    fs.writeFileSync(path.join(targetDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
    // Also write a root-level copy for debugging (gitignored via public/data/).
    console.log(`✅ Synced ${count} configs + manifest.json (v${manifest.version})`);
  } catch (error) {
    console.error('❌ Error syncing data:', error);
    process.exit(1);
  }
}

syncData();
