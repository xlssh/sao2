import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// Minimal required-shape checks: every shipped cfg must be a non-empty
// JSON array (or object) that parses. Key tables get an id-field check.
const ID_FIELD_HINTS = {
  cfg_hero: ['cfgHeroId'],
  cfg_item: ['cfgItemId'],
  cfg_equipment: ['cfgEquipmentId'],
  cfg_skill_active: ['cfgSkillActiveId'],
  cfg_skill_passive: ['cfgSkillPassiveId'],
  cfg_boss: ['cfgBossId'],
  cfg_gacha: ['cfgGachaId'],
  cfg_shop: ['cfgItemId', 'idx'],
  cfg_chapter: ['cfgChapterId'],
  cfg_raid: ['cfgRaidId'],
};

let failures = 0;
const files = fs.readdirSync(rootDir).filter((f) => f.startsWith('cfg_') && f.endsWith('.json'));
console.log(`🔍 Validating ${files.length} configs...`);

for (const file of files.sort()) {
  const full = path.join(rootDir, file);
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(full, 'utf8'));
  } catch (e) {
    console.error(`❌ ${file}: invalid JSON (${e.message})`);
    failures++;
    continue;
  }
  const rows = Array.isArray(parsed) ? parsed.length : Object.keys(parsed).length;
  if (rows === 0) {
    console.error(`❌ ${file}: empty table`);
    failures++;
    continue;
  }
  const base = file.replace(/\.json$/, '');
  const hints = ID_FIELD_HINTS[base];
  if (hints && Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0] === 'object') {
    const keys = Object.keys(parsed[0]);
    if (!hints.some((h) => keys.includes(h))) {
      console.error(`❌ ${file}: missing expected id field (want one of ${hints.join(', ')}, got [${keys.slice(0, 6).join(', ')}])`);
      failures++;
      continue;
    }
  }
}

if (failures > 0) {
  console.error(`❌ Validation failed: ${failures} file(s)`);
  process.exit(1);
}
console.log('✅ All configs valid');
